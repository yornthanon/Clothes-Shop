package com.vanna.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.nio.file.Files;
import java.nio.file.Path;

@Component
public class BakongStartupLogger implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(BakongStartupLogger.class);
    private final BakongProperties props;

    public BakongStartupLogger(BakongProperties props) {
        this.props = props;
    }

    @Override
    public void run(ApplicationArguments args) {
        Path script = Path.of("node-khqr", "generate.mjs");
        log.info(
                "Bakong KHQR ready account={} merchant={} currency={} node={} script={} tokenSet={}",
                props.getReceiveAccount(),
                props.getMerchantName(),
                props.getCurrency(),
                props.getNodeBinary(),
                Files.isRegularFile(script),
                props.getToken() != null && !props.getToken().isBlank()
        );
    }
}

@Component
class PaywayStartupLogger implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(PaywayStartupLogger.class);
    private final PaywayProperties props;

    PaywayStartupLogger(PaywayProperties props) {
        this.props = props;
    }

    @Override
    public void run(ApplicationArguments args) {
        log.info(
                "ABA PayWay ready merchantSet={} keySet={} currency={} base={}",
                props.getMerchantId() != null && !props.getMerchantId().isBlank(),
                props.isConfigured(),
                props.getCurrency(),
                props.getBaseUrl()
        );
    }
}
