package com.vanna.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Loads backend/.env and backend/.env.production into the Spring Environment
 * without overriding variables already set in the OS / Railway.
 */
public class DotenvEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        Map<String, Object> values = new LinkedHashMap<>();
        String userDir = System.getProperty("user.dir", ".");
        for (Path dir : List.of(
                Path.of(userDir),
                Path.of(userDir, "backend"),
                Path.of("."),
                Path.of("backend")
        )) {
            loadFile(dir.resolve(".env"), values);
            loadFile(dir.resolve(".env.production"), values);
        }
        if (!values.isEmpty()) {
            environment.getPropertySources().addLast(new MapPropertySource("vannaDotenv", values));
        }
    }

    private void loadFile(Path path, Map<String, Object> into) {
        if (!Files.isRegularFile(path)) {
            return;
        }
        try {
            for (String raw : Files.readAllLines(path)) {
                String line = raw.trim();
                if (line.isEmpty() || line.startsWith("#") || !line.contains("=")) {
                    continue;
                }
                int eq = line.indexOf('=');
                String key = line.substring(0, eq).trim();
                String value = line.substring(eq + 1).trim();
                if ((value.startsWith("\"") && value.endsWith("\""))
                        || (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.substring(1, value.length() - 1);
                }
                if (!key.isEmpty() && System.getenv(key) == null && !into.containsKey(key)) {
                    into.put(key, value);
                }
            }
        } catch (IOException ignored) {
            // optional file
        }
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
