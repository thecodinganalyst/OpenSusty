FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
RUN set -eu; for delay in 0 10 30; do sleep "$delay"; if ./mvnw -B -ntp --version; then break; fi; test "$delay" != 30 || exit 1; done
RUN ./mvnw -B -ntp package -DskipTests
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/opensusty-api-0.0.1-SNAPSHOT.jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
