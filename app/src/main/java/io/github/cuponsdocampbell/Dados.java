package io.github.cuponsdocampbell;

import android.content.Context;

import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Guarda cada informação em um arquivo só do aplicativo: cupons, itens vistos, economia e preferências. */
class Dados {
    private final File pasta;
    private final ConcurrentHashMap<String, String> memoria = new ConcurrentHashMap<>();
    private final ExecutorService grava = Executors.newSingleThreadExecutor();

    Dados(Context c) { pasta = new File(c.getFilesDir(), "dados"); pasta.mkdirs(); }

    private static boolean nomeBom(String k) { return k.matches("[a-z]{2,20}"); }

    Object pega(String k) {
        if (!nomeBom(k)) return null;
        String t = memoria.get(k);
        if (t == null) try (InputStream i = new FileInputStream(new File(pasta, k))) { t = new String(tudo(i), StandardCharsets.UTF_8); memoria.put(k, t); } catch (IOException e) { return null; }
        try { return ((JSONObject) new JSONTokener(t).nextValue()).get("v"); } catch (JSONException | ClassCastException e) { return null; }
    }

    boolean liga(String k) { Object v = pega(k); return v == null || Boolean.TRUE.equals(v); }

    void poe(String k, Object v) {
        if (!nomeBom(k)) return;
        String t;
        try { t = new JSONObject().put("v", v).toString(); } catch (JSONException e) { return; }
        if (t.length() > 6_000_000) return;
        memoria.put(k, t);
        grava.execute(() -> {
            File f = new File(pasta, k), n = new File(pasta, k + ".novo");
            try (FileOutputStream o = new FileOutputStream(n)) { o.write(t.getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { return; }
            n.renameTo(f);
        });
    }

    static byte[] tudo(InputStream i) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n); return o.toByteArray(); }

    static String asset(Context c, String n) { try (InputStream i = c.getAssets().open(n)) { return new String(tudo(i), StandardCharsets.UTF_8); } catch (IOException e) { return ""; } }
}
