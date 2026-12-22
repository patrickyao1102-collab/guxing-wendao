package com.guxing.wendao;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.io.File;

/** 启动流程：先显示 boot.html（检查 / 下载更新进度），更新完成或没网时再进入游戏 index.html。 */
public class MainActivity extends Activity {
    private WebView web;
    private Updater updater;
    private volatile boolean gameLoaded = false;
    private File updateDir;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideBars();
        updateDir = new File(getFilesDir(), "update");
        try { WebView.setWebContentsDebuggingEnabled(true); } catch (Exception ignored) {}
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setTextZoom(100);                                  // 不随系统字体放大，避免 UI 错位
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        s.setOffscreenPreRaster(true);
        web.setLayerType(View.LAYER_TYPE_HARDWARE, null);    // 画布走 GPU
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false); web.setOnLongClickListener(v -> true); // 长按不弹选择菜单
        if (android.os.Build.VERSION.SDK_INT >= 28) {        // 刘海屏也铺满
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        if (BuildConfig.TEST_URL.length() > 0) {             // 测试版壳：不带素材、不走热更新，直接开线上测试页
            web.setWebViewClient(new android.webkit.WebViewClient());
            web.setBackgroundColor(0xFF000000);
            web.addJavascriptInterface(new Bridge(), "GuxingApp");   // 12-21：纠错反馈导出也要用（saveShare）
            setContentView(web);
            web.loadUrl(BuildConfig.TEST_URL);
            return;
        }
        web.setWebViewClient(new Client(getAssets(), updateDir));
        web.setBackgroundColor(0xFF000000);
        web.addJavascriptInterface(new Bridge(), "GuxingApp");
        setContentView(web);
        if (BuildConfig.NO_UPDATE) {                         // 完整版：整包素材都在 APK 里，不联网检查更新，直接进游戏
            gameLoaded = true;
            web.loadUrl("https://appassets.local/index.html" + BuildConfig.START_QUERY);
            return;
        }
        web.loadUrl("https://appassets.local/boot.html");
        updater = new Updater(this, updateDir, new Updater.Listener() {
            @Override public void onStatus(final String text, final int done, final int total, final long bytes) {
                runOnUiThread(() -> js("window.onBoot && onBoot(" + Updater.q(text) + "," + done + "," + total + "," + bytes + ")"));
            }
            @Override public void onFinished(final boolean updated, final String note) {
                // 12-23：结果留在屏幕上一秒半再进游戏，不然「已是最新」「没连上」一闪就过，看不见
                runOnUiThread(() -> { js("window.onBoot && onBoot(" + Updater.q(note) + ",1,1,0)"); web.postDelayed(MainActivity.this::startGame, 1500); });
            }
        });
        updater.start();
    }

    private void js(String code) { try { web.evaluateJavascript(code, null); } catch (Exception ignored) {} }

    private synchronized void startGame() {
        if (gameLoaded) return; gameLoaded = true;
        web.loadUrl("https://appassets.local/index.html");
    }

    /** 页面里可调用：GuxingApp.version() 当前已安装的游戏版本；GuxingApp.skip() 跳过更新直接进游戏 */
    class Bridge {
        @JavascriptInterface public String version() { return updater == null ? "" : updater.installedVersion(); }
        @JavascriptInterface public void skip() { if (updater != null) updater.cancel(); runOnUiThread(MainActivity.this::startGame); }
        // 12-19 分包（万妖塔一层等，见 PackLoader.java / game/pack_dl.js）：已装版本、开始下载、下载进度
        @JavascriptInterface public String packInfo(String name) { return PackLoader.installed(updateDir, name); }
        @JavascriptInterface public void packStart(String name, String base) { PackLoader.start(name, base, updateDir, new File(getFilesDir(), "pack_tmp")); }
        @JavascriptInterface public String packStatus(String name) { return PackLoader.status(name); }
        // 12-21 纠错反馈（game/r1231fb/fb.js）：把导出的 html 存进手机「下载」文件夹，再弹出系统分享（发微信 / 邮件 / 网盘都行）
        @JavascriptInterface public String saveShare(String name, String b64) {
            try {
                byte[] data = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                android.net.Uri uri = null; String where;
                if (android.os.Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name);
                    v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "text/html");
                    v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS + "/孤星问道反馈");
                    uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    try (java.io.OutputStream o = getContentResolver().openOutputStream(uri)) { o.write(data); }
                    where = "下载/孤星问道反馈/" + name;
                } else {
                    File dir = new File(getExternalFilesDir(null), "反馈"); dir.mkdirs();
                    File f = new File(dir, name); try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(data); }
                    where = f.getAbsolutePath();
                }
                if (uri != null) {
                    final android.net.Uri u = uri;
                    runOnUiThread(() -> { try {
                        android.content.Intent it = new android.content.Intent(android.content.Intent.ACTION_SEND);
                        it.setType("text/html"); it.putExtra(android.content.Intent.EXTRA_STREAM, u);
                        it.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(android.content.Intent.createChooser(it, "把反馈发出去"));
                    } catch (Exception ignored) {} });
                }
                return where;
            } catch (Exception e) { return ""; }
        }
    }

    private void hideBars() {
        View v = getWindow().getDecorView();
        v.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) { super.onWindowFocusChanged(hasFocus); if (hasFocus) hideBars(); }
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); hideBars(); }
    @Override public void onBackPressed() { /* 游戏内不响应返回键退出，避免误触 */ }
}
