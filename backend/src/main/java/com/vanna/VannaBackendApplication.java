package com.vanna;

import com.vanna.config.BakongProperties;
import com.vanna.config.PaywayProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties({BakongProperties.class, PaywayProperties.class})
public class VannaBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(VannaBackendApplication.class, args);
	}

}
