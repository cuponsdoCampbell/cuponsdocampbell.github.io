package io.github.cuponsdocampbell;

import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

/** Só a versão de teste tem loja simulada. */
class Simulado { static WebResourceResponse responde(WebResourceRequest r) { return null; } }
