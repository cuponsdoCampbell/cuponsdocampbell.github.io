package io.github.cuponsdocampbell;

import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

/** Loja de mentira para testar o aplicativo sem usar uma loja de verdade. */
class Simulado {
    private static String valendo = "";
    static WebResourceResponse responde(WebResourceRequest r) {
        if (!"www.netshoes.com.br".equals(r.getUrl().getHost())) return null;
        String p = r.getUrl().getPath(), t, m = "text/html";
        if (p.equals("/api/cupom")) {
            String c = r.getUrl().getQueryParameter("code"); boolean ok = "15TREINO".equalsIgnoreCase(c);
            try { Thread.sleep(400); } catch (InterruptedException e) { /* segue */ }
            valendo = ok ? "15TREINO" : "";
            t = "{\"ok\":" + ok + ",\"message\":\"" + (ok || c == null || c.isEmpty() ? "" : "Cupom inválido para esta compra") + "\",\"cart\":{\"total\":" + (ok ? "254.99" : "299.99") + ",\"discount\":" + (ok ? "45.00" : "0.00") + ",\"coupon\":\"" + valendo + "\"}}";
            m = "application/json";
        } else if (p.equals("/") || p.isEmpty()) {
            t = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='font:18px sans-serif;margin:16px'><header><a href='/cart' aria-label='Carrinho'>Carrinho <b>1</b></a></header><h1>Loja simulada</h1>";
        } else if (p.equals("/cart")) {
            boolean ok = !valendo.isEmpty();
            t = "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='font:18px sans-serif;margin:16px'><h1>Carrinho</h1><p>Camiseta de treino</p><div id=ap>" + (ok ? "<div>Cupom 15TREINO <button id=rm>Remover cupom</button></div>" : "") + "</div><form id=f><label>Cupom de desconto <input name=cupom id=c></label><button>Aplicar</button></form><p id=er></p><div><span>Total</span> <b id=t>R$ " + (ok ? "254,99" : "299,99") + "</b></div>"
              + "<script>const $=i=>document.getElementById(i),vai=o=>{$('er').textContent=o.message;$('t').textContent='R$ '+o.cart.total.toFixed(2).replace('.',',');$('ap').innerHTML=o.cart.coupon?'<div>Cupom '+o.cart.coupon+' <button id=rm>Remover cupom</button></div>':'';if(!o.message)$('c').value='';liga()},pede=()=>fetch('/api/cupom?code='+encodeURIComponent($('c').value)).then(r=>r.json()).then(vai),liga=()=>{const x=$('rm');if(x)x.onclick=()=>{$('c').value='';pede()}};$('f').onsubmit=e=>{e.preventDefault();pede()};liga()</script>";
        } else return null;
        WebResourceResponse w = new WebResourceResponse(m, "utf-8", new ByteArrayInputStream(t.getBytes(StandardCharsets.UTF_8)));
        return w;
    }
}
