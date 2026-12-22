package io.github.cuponsdocampbell;

import android.content.Context;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Abre o site na hora pela cópia guardada, busca a versão nova por trás e funciona sem internet. */
class Site {
    private final Context c;
    private final File pasta;
    private final ExecutorService fila = Executors.newFixedThreadPool(2);

    Site(Context c) { this.c = c; pasta = new File(c.getCacheDir(), "site"); pasta.mkdirs(); }

    void fundo(Runnable r) { fila.execute(r); }

    private static byte[] rede(String caminho, int espera) {
        HttpURLConnection h = null;
        try {
            h = (HttpURLConnection) new URL(Principal.ENDERECO + caminho).openConnection();
            h.setConnectTimeout(espera); h.setReadTimeout(espera * 2); h.setRequestProperty("Cache-Control", "no-cache"); h.setUseCaches(false);
            if (h.getResponseCode() != 200) return null;
            try (InputStream i = h.getInputStream()) { return Dados.tudo(i); }
        } catch (IOException e) { return null; } finally { if (h != null) h.disconnect(); }
    }

    private byte[] guardado(String n) {
        try (InputStream i = new FileInputStream(new File(pasta, n))) { return Dados.tudo(i); } catch (IOException e) { /* ainda não baixou */ }
        try (InputStream i = c.getAssets().open("site/" + n)) { return Dados.tudo(i); } catch (IOException e) { return null; }
    }

    private byte[] busca(String n, int espera) {
        byte[] b = rede(n, espera);
        if (b != null && b.length > 0) { File t = new File(pasta, n + ".novo"); try (FileOutputStream o = new FileOutputStream(t)) { o.write(b); } catch (IOException e) { return b; } t.renameTo(new File(pasta, n)); }
        return b;
    }

    WebResourceResponse responde(WebResourceRequest r) {
        Uri u = r.getUrl();
        String h = u.getHost(), p = u.getPath();
        if (h == null || p == null || !"GET".equals(r.getMethod())) return null;
        // letras do site, que já vêm no aplicativo
        if (h.equals("fonts.googleapis.com")) return texto("text/css", "@font-face{font-family:Anton;src:url(" + Principal.ENDERECO + "_letras/anton.ttf)}@font-face{font-family:'DM Sans';font-weight:100 1000;src:url(" + Principal.ENDERECO + "_letras/dmsans.ttf)}");
        if (!h.equals(Principal.SITE)) return null;
        if (p.startsWith("/_letras/")) return volta("font/ttf", c.getResources().openRawResource(p.endsWith("anton.ttf") ? R.font.anton : R.font.dmsans));
        String n = p.equals("/") ? "index.html" : p.substring(1);
        if (!n.matches("[a-z0-9-]+\\.(html|js|png|webmanifest)")) return null;
        byte[] b;
        if (n.equals("cupons.js")) { b = busca(n, 2500); if (b == null) b = guardado(n); }
        else { b = guardado(n); if (b == null) b = busca(n, 6000); else fundo(() -> busca(n, 8000)); }
        if (b == null) return null;
        String m = n.endsWith("html") ? "text/html" : n.endsWith("js") ? "text/javascript" : n.endsWith("png") ? "image/png" : "application/manifest+json";
        return volta(m, new ByteArrayInputStream(b));
    }

    private static WebResourceResponse volta(String m, InputStream i) { return new WebResourceResponse(m, m.startsWith("text") ? "utf-8" : null, 200, "OK", Collections.singletonMap("Cache-Control", "no-store"), i); }
    private static WebResourceResponse texto(String m, String t) { return volta(m, new ByteArrayInputStream(t.getBytes(StandardCharsets.UTF_8))); }

    /** Lista de cupons com código, no formato que o motor usa. */
    JSONArray cupons() {
        byte[] b = busca("cupons.js", 6000);
        if (b == null) b = guardado("cupons.js");
        if (b == null) return null;
        String t = new String(b, StandardCharsets.UTF_8);
        try {
            int f = t.indexOf("window.CUPONS_EM"); if (f < 0) f = t.length();
            JSONArray l = new JSONArray(t.substring(t.indexOf('['), t.lastIndexOf(']', f) + 1)), r = new JSONArray();
            for (int i = 0; i < l.length() && r.length() < 2000; i++) {
                JSONObject o = l.getJSONObject(i), n = new JSONObject();
                if (o.optString("loja").isEmpty() || o.optString("cod").isEmpty()) continue;
                for (String k : new String[]{"loja", "desc", "tit", "cod", "val", "url", "st"}) { String v = o.optString(k); n.put(k, v.length() > 400 ? v.substring(0, 400) : v); }
                r.put(n);
            }
            return r.length() == 0 ? null : r;
        } catch (JSONException | StringIndexOutOfBoundsException e) { return null; }
    }

    JSONObject versao() { byte[] b = rede("app/versao.json", 6000); try { return b == null ? null : new JSONObject(new String(b, StandardCharsets.UTF_8)); } catch (JSONException e) { return null; } }
}
