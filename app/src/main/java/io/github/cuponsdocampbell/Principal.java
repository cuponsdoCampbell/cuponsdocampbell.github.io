package io.github.cuponsdocampbell;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Tela única: o site dos cupons e, por cima dele, a loja aberta com os botões de cupom. */
public class Principal extends Activity {
    static final String SITE = "cuponsdocampbell.github.io";
    static final String ENDERECO = "https://" + SITE + "/";
    /** O que a página da loja pode gravar no aparelho. A lista de cupons vem só do site. */
    private static final Set<String> GRAVA = new HashSet<>(Arrays.asList("itens", "economias", "entrou", "mudas", "esgotados"));

    private Dados dados;
    private Site site;
    private WebView casa, loja;
    private FrameLayout moldura;
    private LinearLayout telaLoja, barra;
    private TextView titulo, endereco, principal, cupons;
    private ProgressBar anda;
    private JavaScriptReplyProxy canal, canalCasa;
    private ValueCallback<Uri[]> escolhe;
    private String uaCelular, novaVersao = "";
    private boolean computador, painelAberto, noCarrinho, testando;
    private Set<String> lojas;
    private final java.util.Map<String, String> nomes = new java.util.HashMap<>();
    private Typeface cartaz, texto;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        dados = new Dados(this);
        site = new Site(this);
        cartaz = getResources().getFont(R.font.anton);
        texto = getResources().getFont(R.font.dmsans);
        lojas = new HashSet<>();
        for (String l : Dados.asset(this, "lojas.txt").split("\n")) { String[] d = l.split("\\|"); if (d.length == 2) { nomes.put(d[0], d[1]); lojas.add("https://" + d[0]); lojas.add("https://*." + d[0]); } }
        if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true);
        FrameLayout raiz = new FrameLayout(this);
        raiz.setBackgroundColor(getColor(R.color.fundo));
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) || !WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            new AlertDialog.Builder(this).setTitle("Atualize o Android System WebView").setMessage("Este celular está com uma versão antiga do componente que abre as páginas. Atualize o Android System WebView e o Chrome na Play Store e abra o aplicativo de novo.").setPositiveButton("Entendi", (d, i) -> finish()).setCancelable(false).show();
            setContentView(raiz);
            return;
        }
        casa = new WebView(this);
        casa.setBackgroundColor(getColor(R.color.fundo));
        ajusta(casa);
        ponte(casa, new HashSet<>(Arrays.asList("https://" + SITE)), true);
        casa.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (SITE.equals(r.getUrl().getHost()) && !r.getUrl().getPath().endsWith(".apk")) return false;
                abre(r.getUrl().toString());
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return site.responde(r); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        casa.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onCreateWindow(WebView v, boolean dialogo, boolean toque, Message m) { return janelaNova(m); }
        });
        raiz.addView(casa, cheio());
        montaLoja();
        telaLoja.setVisibility(View.GONE);
        raiz.addView(telaLoja, cheio());
        setContentView(raiz);
        casa.loadUrl(ENDERECO);
        atualiza();
        if (b != null && b.getString("loja") != null) abre(b.getString("loja"));
        else recebeCompartilhado(getIntent());
    }

    // ---------- site ----------

    private void atualiza() {
        site.fundo(() -> {
            JSONArray l = site.cupons();
            if (l != null) dados.poe("cupons", l);
            JSONObject v = site.versao();
            if (v != null && v.optInt("codigo") > BuildConfig.VERSION_CODE && v.optString("apk").startsWith(ENDERECO)) {
                novaVersao = v.optString("apk");
                runOnUiThread(() -> { if (canalCasa != null) manda(canalCasa, "nova", v.optString("nome")); });
            }
        });
    }

    private long visto = System.currentTimeMillis();

    @Override protected void onResume() {
        super.onResume();
        if (casa != null && System.currentTimeMillis() - visto > 20 * 60000) { visto = System.currentTimeMillis(); atualiza(); if (loja == null) casa.reload(); }
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); recebeCompartilhado(i); }

    /** Produto compartilhado de outro aplicativo: abre aqui, com os cupons. */
    private void recebeCompartilhado(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return;
        String t = i.getStringExtra(Intent.EXTRA_TEXT);
        Matcher m = Pattern.compile("https?://\\S+").matcher(t == null ? "" : t);
        if (m.find()) abre(m.group().replaceFirst("^http://", "https://")); else aviso("Não achei um link de loja nesse texto.");
        i.setAction(Intent.ACTION_MAIN);
    }

    // ---------- loja ----------

    private int px(float dp) { return Math.round(dp * getResources().getDisplayMetrics().density); }
    private static ViewGroup.LayoutParams cheio() { return new ViewGroup.LayoutParams(-1, -1); }

    private TextView letra(String s, float tam, int cor, Typeface f) {
        TextView t = new TextView(this);
        t.setText(s); t.setTextSize(tam); t.setTextColor(getColor(cor)); t.setTypeface(f); t.setIncludeFontPadding(false); t.setMaxLines(1); t.setEllipsize(TextUtils.TruncateAt.END);
        return t;
    }

    private ImageButton icone(int d, String nome, View.OnClickListener f) {
        ImageButton i = new ImageButton(this);
        i.setImageResource(d); i.setContentDescription(nome); i.setOnClickListener(f); i.setLayoutParams(new LinearLayout.LayoutParams(px(50), px(52)));
        i.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33FFCF9A), null, forma(0xFFFFFFFF, 12)));
        return i;
    }

    private GradientDrawable forma(int cor, float raio) { GradientDrawable g = new GradientDrawable(); g.setColor(cor); g.setCornerRadius(px(raio)); return g; }

    private TextView botao(String s, int fundo, int cor, View.OnClickListener f) {
        TextView t = letra(s, 16, cor, Typeface.create(texto, Typeface.BOLD));
        t.setGravity(Gravity.CENTER); t.setPadding(px(14), 0, px(14), 0); t.setOnClickListener(f); t.setClickable(true); t.setFocusable(true);
        t.setBackground(new RippleDrawable(ColorStateList.valueOf(0x44FFFFFF), forma(getColor(fundo), 12), null));
        return t;
    }

    private void montaLoja() {
        telaLoja = new LinearLayout(this);
        telaLoja.setOrientation(LinearLayout.VERTICAL);
        telaLoja.setBackgroundColor(getColor(R.color.barra));
        LinearLayout topo = new LinearLayout(this);
        topo.setGravity(Gravity.CENTER_VERTICAL);
        topo.setPadding(px(4), px(2), px(4), px(2));
        topo.addView(icone(R.drawable.i_fechar, "Voltar aos cupons", v -> fecha()));
        LinearLayout textos = new LinearLayout(this);
        textos.setOrientation(LinearLayout.VERTICAL);
        titulo = letra("", 19, R.color.tinta, cartaz);
        endereco = letra("", 13, R.color.suave, texto);
        textos.addView(titulo);
        LinearLayout.LayoutParams e = new LinearLayout.LayoutParams(-2, -2); e.topMargin = px(3);
        textos.addView(endereco, e);
        topo.addView(textos, new LinearLayout.LayoutParams(0, -2, 1));
        topo.addView(icone(R.drawable.i_mais, "Mais opções", this::menu));
        telaLoja.addView(topo, new LinearLayout.LayoutParams(-1, px(56)));
        anda = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        anda.setProgressTintList(ColorStateList.valueOf(getColor(R.color.ambar)));
        anda.setProgressBackgroundTintList(ColorStateList.valueOf(getColor(R.color.barra)));
        telaLoja.addView(anda, new LinearLayout.LayoutParams(-1, px(3)));
        moldura = new FrameLayout(this);
        telaLoja.addView(moldura, new LinearLayout.LayoutParams(-1, 0, 1));
        barra = new LinearLayout(this);
        barra.setGravity(Gravity.CENTER_VERTICAL);
        barra.setPadding(px(6), px(8), px(12), px(8));
        barra.addView(icone(R.drawable.i_voltar, "Voltar uma página", v -> { if (loja != null && loja.canGoBack()) loja.goBack(); else fecha(); }));
        cupons = botao("Cupons", R.color.botao, R.color.tinta, v -> manda(canal, "painel", null));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, px(50)); p.leftMargin = px(2); p.rightMargin = px(8);
        barra.addView(cupons, p);
        principal = botao("Testar no carrinho", R.color.laranja, R.color.escuro, v -> { if (!testando) manda(canal, "testar", null); });
        barra.addView(principal, new LinearLayout.LayoutParams(0, px(50), 1));
        telaLoja.addView(barra, new LinearLayout.LayoutParams(-1, -2));
    }

    void abre(String url) {
        if (url == null) return;
        if (url.startsWith("http://")) url = "https://" + url.substring(7);
        if (!url.startsWith("https://")) return;
        if (url.startsWith(ENDERECO)) { if (url.endsWith(".apk")) fora(url); return; }
        limpaLoja();
        computador = false; painelAberto = false; testando = false; noCarrinho = false;
        loja = new WebView(this);
        ajusta(loja);
        uaCelular = loja.getSettings().getUserAgentString();
        ponte(loja, lojas, false);
        loja.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return desvia(r.getUrl().toString(), r.hasGesture(), r.isForMainFrame()); }
            @Override public void onPageStarted(WebView v, String u, Bitmap f) { onde(u); }
            @Override public void doUpdateVisitedHistory(WebView v, String u, boolean r) { onde(u); }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return Simulado.responde(r); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { limpaLoja(); telaLoja.setVisibility(View.GONE); aviso("A página da loja fechou. Abra de novo."); return true; }
        });
        loja.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView v, int n) { anda.setProgress(n); anda.setVisibility(n >= 100 ? View.INVISIBLE : View.VISIBLE); }
            @Override public boolean onCreateWindow(WebView v, boolean dialogo, boolean toque, Message m) { return janelaNova(m); }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (escolhe != null) escolhe.onReceiveValue(null);
                escolhe = c;
                try { startActivityForResult(p.createIntent(), 7); return true; } catch (ActivityNotFoundException e) { escolhe = null; return false; }
            }
        });
        loja.setDownloadListener((u, ua, disp, tipo, tam) -> baixa(u, ua, disp, tipo));
        moldura.addView(loja, new FrameLayout.LayoutParams(-1, -1));
        botoes("", 0, false);
        telaLoja.setVisibility(View.VISIBLE);
        onde(url);
        loja.loadUrl(url);
    }

    private void onde(String u) {
        String h = Uri.parse(u).getHost();
        if (h == null) return;
        h = h.replaceFirst("^(www|m)\\.", "");
        endereco.setText(h);
        String nome = null;
        for (String d : nomes.keySet()) if (h.equals(d) || h.endsWith("." + d)) { nome = nomes.get(d); break; }
        barra.setVisibility(nome != null ? View.VISIBLE : View.GONE);
        titulo.setText(nome != null ? nome : h);
    }

    private void botoes(String nome, int n, boolean carrinho) {
        if (!nome.isEmpty()) titulo.setText(nome);
        cupons.setText(n > 0 ? "Cupons " + n : "Cupons");
        cupons.setEnabled(n > 0); cupons.setAlpha(n > 0 ? 1 : .5f);
        principal.setText(testando ? "Testando os cupons…" : carrinho ? "Testar cupons" : "Testar no carrinho");
        principal.setAlpha(testando || n == 0 ? .6f : 1); principal.setEnabled(n > 0);
    }

    private void limpaLoja() {
        canal = null;
        if (loja == null) return;
        moldura.removeAllViews(); loja.stopLoading(); loja.destroy(); loja = null;
        titulo.setText("");
        CookieManager.getInstance().flush();
    }

    private void fecha() {
        telaLoja.setVisibility(View.GONE);
        limpaLoja();
        if (canalCasa != null) manda(canalCasa, "voltou", null);
    }

    private void menu(View v) {
        PopupMenu m = new PopupMenu(new android.view.ContextThemeWrapper(this, android.R.style.Theme_Material), v, Gravity.END);
        m.getMenu().add(0, 1, 0, "Recarregar");
        m.getMenu().add(0, 2, 1, "Testar cupons sozinho").setCheckable(true).setChecked(dados.liga("auto"));
        m.getMenu().add(0, 3, 2, "Versão para computador").setCheckable(true).setChecked(computador);
        m.getMenu().add(0, 4, 3, "Abrir no navegador");
        m.setOnMenuItemClickListener(this::escolheu);
        m.show();
    }

    private boolean escolheu(MenuItem i) {
        if (loja == null) return true;
        switch (i.getItemId()) {
            case 1: loja.reload(); break;
            case 2: { boolean a = !dados.liga("auto"); dados.poe("auto", a); aviso(a ? "Os cupons serão testados sozinhos no carrinho." : "Agora os cupons só são testados quando você tocar no botão."); loja.reload(); break; }
            case 3: {
                computador = !computador;
                Matcher m = Pattern.compile("Chrome/[\\d.]+").matcher(uaCelular);
                loja.getSettings().setUserAgentString(computador ? "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) " + (m.find() ? m.group() : "Chrome/120.0.0.0") + " Safari/537.36" : uaCelular);
                loja.reload(); break;
            }
            case 4: fora(loja.getUrl()); break;
        }
        return true;
    }

    // ---------- navegação ----------

    /** Links que não são de página: pergunta antes de sair para outro aplicativo. */
    private boolean desvia(String u, boolean toque, boolean inteira) {
        if (u.startsWith("https://") || u.startsWith("about:") || u.startsWith("blob:") || u.startsWith("data:")) return false;
        if (u.startsWith("http://")) { if (inteira && loja != null) loja.loadUrl("https://" + u.substring(7)); return inteira; }
        try {
            Intent i = u.startsWith("intent:") ? Intent.parseUri(u, Intent.URI_INTENT_SCHEME) : new Intent(Intent.ACTION_VIEW, Uri.parse(u));
            String f = i.getStringExtra("browser_fallback_url");
            if (f != null && f.startsWith("https://")) { if (loja != null) loja.loadUrl(f); return true; }
            if (!toque) return true; // a loja tentando abrir o aplicativo dela sozinha: os cupons só são testados aqui
            i.addCategory(Intent.CATEGORY_BROWSABLE); i.setComponent(null); i.setSelector(null);
            new AlertDialog.Builder(this).setMessage("Esta página quer abrir outro aplicativo.").setPositiveButton("Abrir", (d, n) -> { try { startActivity(i); } catch (ActivityNotFoundException | SecurityException e) { aviso("Nenhum aplicativo abre este link."); } }).setNegativeButton("Ficar aqui", null).show();
        } catch (Exception e) { return true; }
        return true;
    }

    /** Link que abriria outra janela: segue na mesma tela. */
    private boolean janelaNova(Message m) {
        WebView t = new WebView(this);
        t.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (loja != null && telaLoja.getVisibility() == View.VISIBLE) { if (!desvia(u, true, true)) loja.loadUrl(u); } else abre(u);
                v.post(v::destroy);
                return true;
            }
        });
        ((WebView.WebViewTransport) m.obj).setWebView(t);
        m.sendToTarget();
        return true;
    }

    private void fora(String u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { aviso("Não achei um navegador neste celular."); }
    }

    private void baixa(String u, String ua, String disp, String tipo) {
        if (!u.startsWith("https://")) { aviso("Abra no navegador para baixar este arquivo."); return; }
        String n = URLUtil.guessFileName(u, disp, tipo);
        DownloadManager.Request r = new DownloadManager.Request(Uri.parse(u)).setMimeType(tipo).setTitle(n).addRequestHeader("User-Agent", ua).setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        String c = CookieManager.getInstance().getCookie(u);
        if (c != null) r.addRequestHeader("Cookie", c);
        if (Build.VERSION.SDK_INT >= 29) r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, n); else r.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, n);
        ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
        aviso("Baixando " + n);
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        if (q == 7 && escolhe != null) { escolhe.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r, d)); escolhe = null; }
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (telaLoja != null && telaLoja.getVisibility() == View.VISIBLE) {
            if (painelAberto && !testando && canal != null) manda(canal, "fecha", null);
            else if (loja != null && loja.canGoBack()) loja.goBack();
            else fecha();
        } else if (casa != null && casa.canGoBack()) casa.goBack();
        else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); if (loja != null) b.putString("loja", loja.getUrl()); }
    @Override protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }

    // ---------- ponte com as páginas ----------

    private void ajusta(WebView w) {
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true); s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false);
        s.setSupportMultipleWindows(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptThirdPartyCookies(w, true);
    }

    private void ponte(WebView w, Set<String> origens, boolean doSite) {
        WebViewCompat.addWebMessageListener(w, "CampbellPonte", origens, (v, m, origem, inteira, resposta) -> {
            if (!inteira || m.getData() == null) return;
            if (doSite) canalCasa = resposta; else if (v == loja) canal = resposta; else return;
            try { recebe(new JSONObject(m.getData()), resposta, doSite); } catch (JSONException e) { /* mensagem que não é nossa */ }
        });
        if (doSite) return;
        WebViewCompat.addDocumentStartJavaScript(w, Dados.asset(this, "pagina.js"), origens);
        WebViewCompat.addDocumentStartJavaScript(w, Dados.asset(this, "motor.js"), origens);
    }

    private void manda(JavaScriptReplyProxy c, String acao, String v) {
        if (c == null) return;
        try { c.postMessage(new JSONObject().put("acao", acao).put("v", v).toString()); } catch (Exception e) { /* a página já foi embora */ }
    }

    private void recebe(JSONObject o, JavaScriptReplyProxy r, boolean doSite) throws JSONException {
        switch (o.optString("op")) {
            case "le": {
                JSONObject v = new JSONObject();
                JSONArray ks = o.optJSONArray("ks");
                for (int i = 0; ks != null && i < ks.length(); i++) { Object x = dados.pega(ks.getString(i)); if (x != null) v.put(ks.getString(i), x); }
                r.postMessage(new JSONObject().put("id", o.optInt("id")).put("v", v).toString());
                if (doSite && !novaVersao.isEmpty()) manda(r, "nova", "");
                break;
            }
            case "grava": {
                JSONObject v = o.optJSONObject("o");
                if (v != null && !doSite) for (java.util.Iterator<String> i = v.keys(); i.hasNext(); ) { String k = i.next(); if (GRAVA.contains(k)) dados.poe(k, v.get(k)); }
                r.postMessage(new JSONObject().put("id", o.optInt("id")).put("v", new JSONObject()).toString());
                break;
            }
            case "copia": ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Cupom", o.optString("t"))); break;
            case "estado":
                if (doSite || !o.has("carrinho")) break;
                testando = o.optBoolean("rodando"); painelAberto = o.optBoolean("aberto"); noCarrinho = o.optBoolean("carrinho");
                botoes(o.optString("loja"), o.optInt("n"), noCarrinho);
                break;
            case "aviso": aviso(o.optString("t")); break;
            case "abrir": if (doSite) abre(o.optString("url")); break;
            case "baixar": if (doSite && !novaVersao.isEmpty()) fora(novaVersao); break;
        }
    }

    private void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }
}
