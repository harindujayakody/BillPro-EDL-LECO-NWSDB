package lk.infiax.billpro;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Opens Android's print screen for the page, where the user saves a PDF. Web views ignore window.print(). */
@CapacitorPlugin(name = "PrintPage")
public class PrintPagePlugin extends Plugin {

    @PluginMethod
    public void print(PluginCall call) {
        String name = call.getString("name", "BillPro");
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager printer = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                PrintAttributes a4 = new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build();
                printer.print(name, getBridge().getWebView().createPrintDocumentAdapter(name), a4);
                call.resolve();
            } catch (RuntimeException e) {
                // Some phones come without the print service.
                call.reject("Could not open printing", e);
            }
        });
    }
}
