# Build
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
COPY src src

RUN chmod +x mvnw \
  && ./mvnw -B -DskipTests package \
  && cp target/*.jar app.jar

# Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S clothesshop && adduser -S clothesshop -G clothesshop

COPY --from=build /app/app.jar app.jar

RUN chown -R clothesshop:clothesshop /app
USER clothesshop

ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0"
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
