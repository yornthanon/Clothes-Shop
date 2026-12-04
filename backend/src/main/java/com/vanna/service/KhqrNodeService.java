package com.vanna.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.vanna.config.BakongProperties;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class KhqrNodeService {

    private final BakongProperties props;
    private final JsonMapper mapper = JsonMapper.shared();

    public KhqrNodeService(BakongProperties props) {
        this.props = props;
    }

    public record KhqrResult(String qr, String md5) {
    }

    public KhqrResult generate(Map<String, Object> payload) {
        Path script = resolveScript();
        if (!Files.isRegularFile(script)) {
            throw new IllegalStateException("KHQR generator script not found at " + script.toAbsolutePath());
        }

        Path payloadFile = null;
        try {
            String json = mapper.writeValueAsString(payload);
            String node = props.getNodeBinary() == null || props.getNodeBinary().isBlank()
                    ? "node"
                    : props.getNodeBinary().trim();

            payloadFile = Files.createTempFile("vanna-khqr-", ".json");
            Files.writeString(payloadFile, json, StandardCharsets.UTF_8);

            ProcessBuilder pb = new ProcessBuilder(
                    node,
                    script.toAbsolutePath().toString(),
                    payloadFile.toAbsolutePath().toString()
            );
            pb.directory(script.getParent().toFile());
            pb.redirectErrorStream(false);
            Process process = pb.start();

            String stdout;
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
                stdout = reader.lines().collect(Collectors.joining("\n")).trim();
            }
            String stderr;
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getErrorStream(), StandardCharsets.UTF_8))) {
                stderr = reader.lines().collect(Collectors.joining("\n")).trim();
            }

            boolean finished = process.waitFor(30, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                throw new IllegalStateException("KHQR generator timed out");
            }
            if (process.exitValue() != 0) {
                String details = !stderr.isEmpty() ? stderr : stdout;
                throw new IllegalStateException("KHQR generator failed: " + details);
            }

            JsonNode root = mapper.readTree(stdout);
            String qr = root.path("qr").asString(null);
            String md5 = root.path("md5").asString(null);
            if (qr == null || qr.isBlank() || md5 == null || md5.isBlank()) {
                throw new IllegalStateException("Invalid KHQR output: " + stdout);
            }
            return new KhqrResult(qr, md5);
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalStateException("Unable to generate KHQR: " + e.getMessage(), e);
        } finally {
            if (payloadFile != null) {
                try {
                    Files.deleteIfExists(payloadFile);
                } catch (Exception ignored) {
                    // temp file
                }
            }
        }
    }

    private Path resolveScript() {
        String userDir = System.getProperty("user.dir", ".");
        List<Path> candidates = List.of(
                Path.of("node-khqr", "generate.mjs"),
                Path.of("backend", "node-khqr", "generate.mjs"),
                Path.of(userDir, "node-khqr", "generate.mjs"),
                Path.of(userDir, "backend", "node-khqr", "generate.mjs")
        );
        for (Path candidate : candidates) {
            if (Files.isRegularFile(candidate)) {
                return candidate;
            }
        }
        return candidates.getFirst();
    }
}
