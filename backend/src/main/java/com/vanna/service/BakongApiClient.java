package com.vanna.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.vanna.config.BakongProperties;
import org.springframework.stereotype.Service;

import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManagerFactory;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.time.Duration;
import java.util.Map;

@Service
public class BakongApiClient {

    private final BakongProperties props;
    private final JsonMapper mapper = JsonMapper.shared();
    private final HttpClient httpClient;

    public BakongApiClient(BakongProperties props) {
        this.props = props;
        this.httpClient = buildClient(props);
    }

    public JsonNode checkByMd5(String md5) {
        if (props.getToken() == null || props.getToken().isBlank()) {
            throw new IllegalStateException("Bakong token is not configured.");
        }
        if (md5 == null || md5.isBlank()) {
            throw new IllegalStateException("Payment MD5 is missing.");
        }

        try {
            String body = mapper.writeValueAsString(Map.of("md5", md5));
            String url = trimSlash(props.getBaseUrl()) + "/v1/check_transaction_by_md5";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(30))
                    .header("Authorization", "Bearer " + props.getToken().trim())
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new IllegalStateException(
                        "Bakong HTTP " + response.statusCode() + ": " + response.body()
                );
            }
            return mapper.readTree(response.body());
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException("Bakong check failed: " + e.getMessage(), e);
        }
    }

    private static String trimSlash(String url) {
        if (url == null || url.isBlank()) {
            return "https://api-bakong.nbc.gov.kh";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    private static HttpClient buildClient(BakongProperties props) {
        HttpClient.Builder builder = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(20));
        if (!props.isVerifySsl()) {
            return builder.build();
        }
        String caBundle = props.getCaBundle();
        if (caBundle != null && !caBundle.isBlank()) {
            Path path = Path.of(caBundle.trim());
            if (Files.isRegularFile(path)) {
                try {
                    builder.sslContext(sslContextFromPem(path));
                } catch (Exception ignored) {
                    // fall back to JVM default trust store
                }
            }
        }
        return builder.build();
    }

    private static SSLContext sslContextFromPem(Path pemPath) throws Exception {
        CertificateFactory cf = CertificateFactory.getInstance("X.509");
        KeyStore keyStore = KeyStore.getInstance(KeyStore.getDefaultType());
        keyStore.load(null, null);
        try (InputStream in = Files.newInputStream(pemPath)) {
            int i = 0;
            for (var cert : cf.generateCertificates(in)) {
                keyStore.setCertificateEntry("bakong-ca-" + (i++), (X509Certificate) cert);
            }
        }
        TrustManagerFactory tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        tmf.init(keyStore);
        SSLContext ctx = SSLContext.getInstance("TLS");
        ctx.init(null, tmf.getTrustManagers(), null);
        return ctx;
    }
}
