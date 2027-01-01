package lk.infiax.billpro;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** Shares a bill picture. Capacitor's own share plugin cannot open WhatsApp directly. */
@CapacitorPlugin(name = "BillShare")
public class BillSharePlugin extends Plugin {

    private static final String[] WHATSAPP = { "com.whatsapp", "com.whatsapp.w4b" };

    @PluginMethod
    public void send(PluginCall call) {
        String image = call.getString("image");
        String month = call.getString("month");
        if (image == null || month == null || !month.matches("\\d{4}-\\d{2}")) {
            call.reject("image and month are required");
            return;
        }
        Intent share;
        try {
            Uri uri = save(Base64.decode(image, Base64.DEFAULT), "BillPro-" + month + ".png");
            share = new Intent(Intent.ACTION_SEND)
                .setType("image/png")
                .putExtra(Intent.EXTRA_STREAM, uri)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            // Gives the chosen app access, and the share menu a preview.
            share.setClipData(ClipData.newRawUri(null, uri));
        } catch (IOException | IllegalArgumentException e) {
            call.reject("Could not save the picture", e);
            return;
        }
        if (Boolean.TRUE.equals(call.getBoolean("whatsapp"))) {
            for (String app : WHATSAPP) {
                try {
                    getActivity().startActivity(new Intent(share).setPackage(app));
                    call.resolve();
                    return;
                } catch (ActivityNotFoundException e) {
                    // Not installed. Try the next one, then the share menu.
                }
            }
        }
        getActivity().startActivity(Intent.createChooser(share, null));
        call.resolve();
    }

    /** Keeps only the newest picture, in the app's private cache. */
    private Uri save(byte[] png, String name) throws IOException {
        File folder = new File(getContext().getCacheDir(), "shared");
        folder.mkdirs();
        File[] old = folder.listFiles();
        if (old != null) for (File file : old) file.delete();
        File file = new File(folder, name);
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(png);
        }
        return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
    }
}
