package com.guxing.wendao;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/**
 * 12-19 分包（按需下载的素材包，例如万妖塔第一层 tower1）。
 * 游戏里第一次要用到时（pack_dl.js）调 GuxingApp.packStart(名, 地址)：
 *   1) 取索引 <地址><名>.txt：第一行「v 版本 总字节」，之后每行「part 文件名 字节 sha256前20位 文件数」；
 *   2) 一卷一卷下 <地址><文件名>（zip，不压缩，里面是加扰过的游戏文件，路径相对游戏根目录）——断了能接着下（Range），下完核对大小和指纹；
 *   3) 每卷解到 files/update/（Client.java 读文件时先找这里，和热更新同一个目录；文件不在 version.json 里，热更新不会删它们），解完删掉这卷 zip；
 *   4) 全部解完写 files/update/_packs/<名>.ver = 版本。之后离线也能玩。
 * 纯 Java（不用安卓 API），方便在电脑上单独测试。
 */
public class PackLoader extends Thread {
    private static final Map<String, PackLoader> RUNNING = new HashMap<>();
    private static final int CONNECT_TIMEOUT = 10000, READ_TIMEOUT = 30000;

    private final String name, base; private final File updateDir, tmpDir;
    private volatile String st = "run", msg = "正在连接…", ver = "";
    private volatile long got = 0, total = 0; private volatile int part = 0, parts = 0;

    private PackLoader(String name, String base, File updateDir, File tmpDir) { this.name = name; this.base = base; this.updateDir = updateDir; this.tmpDir = tmpDir; setDaemon(true); }

    static boolean okName(String n) { return n != null && n.matches("[a-z0-9_]{1,32}"); }

    /** 已装好的版本（没装返回空串） */
    public static String installed(File updateDir, String name) {
        if (!okName(name)) return "";
        try { return readAll(new FileInputStream(new File(updateDir, "_packs/" + name + ".ver"))).trim(); } catch (Exception e) { return ""; }
    }

    /** 开始（或接着）下载；已经在下就什么都不做 */
    public static synchronized void start(String name, String base, File updateDir, File tmpDir) {
        if (!okName(name) || base == null || !(base.startsWith("https://") || base.startsWith("http://"))) return;
        PackLoader p = RUNNING.get(name);
        if (p != null && p.isAlive()) return;
        p = new PackLoader(name, base.endsWith("/") ? base : base + "/", updateDir, tmpDir);
        RUNNING.put(name, p); p.start();
    }

    /** 当前状态 JSON：{"st":"none|run|done|err","got":..,"total":..,"part":..,"parts":..,"msg":"..","v":".."} */
    public static synchronized String status(String name) {
        PackLoader p = RUNNING.get(name);
        if (p == null) return "{\"st\":\"none\"}";
        return "{\"st\":\"" + p.st + "\",\"got\":" + p.got + ",\"total\":" + p.total + ",\"part\":" + p.part + ",\"parts\":" + p.parts + ",\"msg\":" + q(p.msg) + ",\"v\":" + q(p.ver) + "}";
    }

    @Override public void run() {
        try {
            String idx = new String(fetch(base + name + ".txt"), StandardCharsets.UTF_8);
            String v = null; List<String[]> list = new ArrayList<>();
            for (String line : idx.split("\n")) {
                String[] a = line.trim().split(" ");
                if (a.length >= 2 && a[0].equals("v")) v = a[1];
                else if (a.length >= 4 && a[0].equals("part")) list.add(a);
            }
            if (v == null || list.isEmpty()) throw new RuntimeException("索引不对");
            ver = v; parts = list.size();
            File packs = new File(updateDir, "_packs"); packs.mkdirs(); tmpDir.mkdirs();
            File prog = new File(packs, name + ".prog");
            Set<String> done = new HashSet<>();
            try { String[] ls = readAll(new FileInputStream(prog)).split("\n"); if (ls.length > 0 && ls[0].trim().equals(v)) for (int i = 1; i < ls.length; i++) if (!ls[i].trim().isEmpty()) done.add(ls[i].trim()); } catch (Exception ignored) {}
            if (done.isEmpty()) writeText(prog, v + "\n");
            long t = 0, g = 0; for (String[] a : list) { long s = Long.parseLong(a[2]); t += s; if (done.contains(a[1])) g += s; }
            total = t; got = g;
            for (int i = 0; i < list.size(); i++) {
                String[] a = list.get(i); String fn = a[1]; long size = Long.parseLong(a[2]); String sha = a[3];
                part = i + 1;
                if (done.contains(fn)) continue;
                if (!fn.matches("[A-Za-z0-9_.-]+")) throw new RuntimeException("分卷名不对");
                File z = new File(tmpDir, fn); boolean fine = false; final long g0 = got;
                for (int tryN = 0; tryN < 4 && !fine; tryN++) {
                    msg = "正在下载";
                    try { download(base + fn, z, size, g0); } catch (Exception e) { msg = "网络不稳，重试中…"; sleep(1500L * (tryN + 1)); continue; }
                    msg = "正在校验";
                    fine = z.length() == size && sha.equals(sha20(z));
                    if (!fine) { z.delete(); msg = "校验没通过，重下这一卷…"; }
                }
                if (!fine) throw new RuntimeException("第 " + (i + 1) + " 卷下载失败");
                msg = "正在解包";
                unzip(z, updateDir);
                z.delete(); done.add(fn); got = g0 + size;
                appendText(prog, fn + "\n");
            }
            writeText(new File(packs, name + ".ver"), v);
            prog.delete();
            msg = "完成"; st = "done";
        } catch (Exception e) {
            msg = e.getMessage() != null && e.getMessage().matches(".*[\\u4e00-\\u9fa5].*") ? e.getMessage() : "网络连接失败"; st = "err";
        }
    }

    /** 下到 out；out 已有一部分就用 Range 接着下 */
    private void download(String url, File out, long size, long g0) throws Exception {
        long have = out.isFile() ? out.length() : 0;
        if (have > size) { out.delete(); have = 0; }
        if (have == size) return;
        HttpURLConnection c = open(url, have);
        try {
            int code = c.getResponseCode();
            boolean append = code == 206 && have > 0;
            if (code == 416) { out.delete(); throw new RuntimeException("range"); }
            if (code != 200 && code != 206) throw new RuntimeException("http " + code);
            if (!append) have = 0;
            try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out, append)) {
                byte[] buf = new byte[65536]; int r; long n = have;
                while ((r = in.read(buf)) > 0) { o.write(buf, 0, r); n += r; got = g0 + n; }
                if (n < size) throw new RuntimeException("断了");   // 没下全：留着已下的部分，下次用 Range 接着下
            }
        } finally { c.disconnect(); }
    }

    /** 自己跟跳转（GitHub Release 会跳到别的域名），每一跳都带上 Range */
    private static HttpURLConnection open(String url, long from) throws Exception {
        for (int hop = 0; hop < 6; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setInstanceFollowRedirects(false); c.setConnectTimeout(CONNECT_TIMEOUT); c.setReadTimeout(READ_TIMEOUT); c.setUseCaches(false);
            c.setRequestProperty("User-Agent", "GuxingWendao");
            if (from > 0) c.setRequestProperty("Range", "bytes=" + from + "-");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) { String loc = c.getHeaderField("Location"); c.disconnect(); url = new URL(new URL(url), loc).toString(); continue; }
            return c;
        }
        throw new RuntimeException("跳转太多");
    }

    private static byte[] fetch(String url) throws Exception {
        HttpURLConnection c = open(url, 0);
        try {
            if (c.getResponseCode() != 200) throw new RuntimeException("http " + c.getResponseCode());
            try (InputStream in = c.getInputStream()) { java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream(); byte[] buf = new byte[8192]; int r; while ((r = in.read(buf)) > 0) b.write(buf, 0, r); return b.toByteArray(); }
        } finally { c.disconnect(); }
    }

    /** 解到 dir；每个文件先写 .part 再改名，路径里不许有 .. */
    private static void unzip(File z, File dir) throws Exception {
        String root = dir.getCanonicalPath() + File.separator;
        try (ZipFile zf = new ZipFile(z)) {
            Enumeration<? extends ZipEntry> es = zf.entries(); byte[] buf = new byte[65536];
            while (es.hasMoreElements()) {
                ZipEntry e = es.nextElement(); if (e.isDirectory()) continue;
                File out = new File(dir, e.getName());
                if (!out.getCanonicalPath().startsWith(root) || e.getName().startsWith("_packs/") || e.getName().equals("version.json")) continue;
                out.getParentFile().mkdirs(); File tmp = new File(out.getPath() + ".part");
                try (InputStream in = zf.getInputStream(e); OutputStream o = new FileOutputStream(tmp)) { int r; while ((r = in.read(buf)) > 0) o.write(buf, 0, r); }
                if (out.exists()) out.delete();
                if (!tmp.renameTo(out)) throw new RuntimeException("写文件失败（手机空间不够？）");
            }
        }
    }

    private static String sha20(File f) {
        try (InputStream in = new FileInputStream(f)) {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[65536]; int r; while ((r = in.read(buf)) > 0) md.update(buf, 0, r);
            StringBuilder sb = new StringBuilder(); for (byte b : md.digest()) sb.append(String.format("%02x", b));
            return sb.substring(0, 20);
        } catch (Exception e) { return ""; }
    }
    private static String readAll(InputStream in) throws Exception {
        try (BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) { StringBuilder sb = new StringBuilder(); char[] b = new char[8192]; int n; while ((n = r.read(b)) > 0) sb.append(b, 0, n); return sb.toString(); }
    }
    private static void writeText(File f, String s) throws Exception { try (OutputStream o = new FileOutputStream(f)) { o.write(s.getBytes(StandardCharsets.UTF_8)); } }
    private static void appendText(File f, String s) throws Exception { try (OutputStream o = new FileOutputStream(f, true)) { o.write(s.getBytes(StandardCharsets.UTF_8)); } }
    private static String q(String s) { return "\"" + (s == null ? "" : s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", " ")) + "\""; }
}
