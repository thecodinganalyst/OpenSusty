package com.opensusty.identity.internal;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "opensusty.oidc")
class OidcLoginKeys {
    private List<Connection> connections = new ArrayList<>();

    public List<Connection> getConnections() { return connections; }
    public void setConnections(List<Connection> connections) { this.connections = connections; }

    public record Connection(UUID tenant, UUID connection, String publicKey) {}
}
