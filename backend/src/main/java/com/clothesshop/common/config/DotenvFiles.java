package com.clothesshop.common.config;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class DotenvFiles {

    private DotenvFiles() {
    }

    public static Map<String, String> read() {
        Map<String, String> values = new LinkedHashMap<>();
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
        return values;
    }

    private static void loadFile(Path path, Map<String, String> into) {
        if (!Files.isRegularFile(path)) {
            return;
        }
        try {
            for (String raw : Files.readAllLines(path)) {
                String line = raw.trim();
                if (!line.isEmpty() && line.charAt(0) == '\uFEFF') {
                    line = line.substring(1).trim();
                }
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
                if (!key.isEmpty() && !into.containsKey(key)) {
                    into.put(key, value);
                }
            }
        } catch (Exception ignored) {
            // optional
        }
    }
}
