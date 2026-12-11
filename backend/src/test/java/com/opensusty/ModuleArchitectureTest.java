package com.opensusty;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModuleArchitectureTest {
    @Test
    void verifiesModuleBoundaries() {
        ApplicationModules.of(OpenSustyApplication.class).verify();
    }
}
