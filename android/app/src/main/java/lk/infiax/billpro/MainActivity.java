package lk.infiax.billpro;

import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    /** The splash leaves after this long even if the page never paints. */
    private static final long SPLASH_LIMIT_MS = 4000;

    private boolean pagePainted = false;
    private boolean splashClosed = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Android hands the old link or notification over again when it rebuilds the app. It was opened already.
        boolean fromRecents = (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        if (savedInstanceState != null || fromRecents) setIntent(new Intent(Intent.ACTION_MAIN));

        SplashScreen splash = SplashScreen.installSplashScreen(this);
        long start = SystemClock.uptimeMillis();
        splash.setKeepOnScreenCondition(() -> !pagePainted && SystemClock.uptimeMillis() - start < SPLASH_LIMIT_MS);
        // The page shows the same picture, so remove the splash at once instead of fading it.
        splash.setOnExitAnimationListener(SplashScreenViewProvider::remove);

        bridgeBuilder.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageCommitVisible(WebView view, String url) {
                view.postVisualStateCallback(0, new WebView.VisualStateCallback() {
                    @Override
                    public void onComplete(long requestId) {
                        pagePainted = true;
                    }
                });
            }
        });
        registerPlugin(BillSharePlugin.class);
        registerPlugin(PrintPagePlugin.class);
        super.onCreate(savedInstanceState);
        getBridge().getWebView().addJavascriptInterface(this, "AndroidSplash");
        // Dark bar icons until main.tsx makes the ones in the status bar light, for the dark header.
        SystemBarStyle light = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT);
        EdgeToEdge.enable(this, light, light);
    }

    /**
     * opening.ts calls this as the splash starts to close. Before WebView 140 the window shows behind the
     * system bars, so it turns light at that moment. Setting a new background here would reset the padding.
     */
    @JavascriptInterface
    public void closing() {
        runOnUiThread(() -> {
            splashClosed = true;
            lightenWindow();
            paintStatusBar();
        });
    }

    private void lightenWindow() {
        if (getWindow().getDecorView().getBackground() instanceof ColorDrawable background) {
            background.setColor(getColor(R.color.canvas));
        }
    }

    /** Capacitor puts the splash colour back after a theme change or rotation. This runs after it. */
    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        if (splashClosed) getWindow().getDecorView().post(this::lightenWindow);
    }

    /** The colour of the page's header, also where the page does not reach behind the status bar. */
    private void paintStatusBar() {
        View decor = getWindow().getDecorView();
        ColorDrawable strip = new ColorDrawable(getColor(R.color.graphite));
        Runnable fit = () -> {
            WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(decor);
            if (insets == null) return;
            strip.setBounds(0, 0, decor.getWidth(), insets.getInsets(WindowInsetsCompat.Type.statusBars()).top);
            decor.invalidate();
        };
        decor.getOverlay().add(strip);
        decor.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> fit.run());
        fit.run();
    }
}
