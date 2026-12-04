# Build
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

RUN apk add --no-cache bash nodejs npm

COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
COPY src src
COPY node-khqr node-khqr

RUN cd node-khqr && npm install --omit=dev \
  && cd /app \
  && chmod +x mvnw \
  && ./mvnw -B -DskipTests package \
  && cp target/*.jar app.jar

# Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN apk add --no-cache nodejs \
  && addgroup -S vanna && adduser -S vanna -G vanna

COPY --from=build /app/app.jar app.jar
COPY --from=build /app/node-khqr /app/node-khqr
COPY storage/credentials/cacert.pem /app/storage/credentials/cacert.pem

RUN chown -R vanna:vanna /app
USER vanna

ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0"
ENV KHQR_NODE_BINARY=node
ENV BAKONG_CA_BUNDLE=/app/storage/credentials/cacert.pem
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
