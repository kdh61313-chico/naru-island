package io.github.naruisland;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** 앱 안에 담긴 게임 파일을 보여 주는 화면 하나짜리 앱 */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net";
  static int gone = 0;
  WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(0xff4bacd0);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setUserAgentString(s.getUserAgentString() + " NaruApp");
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath() == null || u.getPath().equals("/") ? "/index.html" : u.getPath();
        try { return new WebResourceResponse(type(p), text(p) ? "utf-8" : null, getAssets().open("www" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0])); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* 열 앱이 없음 */ }
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        // 화면을 그리던 부분이 멈추면 새로 켠다. 거듭 멈추면 앱을 닫는다
        ((FrameLayout) v.getParent()).removeView(v); v.destroy(); web = null;
        if (++gone > 3) finish(); else recreate();
        return true;
      }
    });
    FrameLayout box = new FrameLayout(this);
    box.setBackgroundColor(0xff4bacd0);
    box.addView(web);
    setContentView(box);
    // 글자판이 올라오면 그만큼 화면을 줄인다
    if (Build.VERSION.SDK_INT >= 30) box.setOnApplyWindowInsetsListener((v, in) -> { v.setPadding(0, 0, 0, in.getInsets(WindowInsets.Type.ime()).bottom); return in; });
    web.loadUrl("https://" + HOST + "/index.html");
  }

  static boolean text(String p) { return p.endsWith(".html") || p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".webmanifest"); }
  static String type(String p) {
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js")) return "text/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".woff2")) return "font/woff2";
    if (p.endsWith(".webmanifest")) return "application/manifest+json";
    return "text/plain";
  }

  @Override public void onWindowFocusChanged(boolean on) {
    super.onWindowFocusChanged(on);
    if (!on) return;
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      WindowInsetsController c = getWindow().getInsetsController();
      if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
  }

  @Override public void onBackPressed() { if (web != null) web.evaluateJavascript("!!(window.naruBack&&naruBack())", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
  @Override protected void onPause() { if (web != null) { web.evaluateJavascript("typeof save==='function'&&save()", null); web.onPause(); } super.onPause(); }
  @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
  @Override protected void onDestroy() { if (web != null) { ((FrameLayout) web.getParent()).removeView(web); web.destroy(); web = null; } super.onDestroy(); }
}
