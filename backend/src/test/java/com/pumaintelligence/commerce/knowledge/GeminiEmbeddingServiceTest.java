package com.pumaintelligence.commerce.knowledge;
import static org.assertj.core.api.Assertions.*;
import java.util.Collections;
import org.junit.jupiter.api.Test;
class GeminiEmbeddingServiceTest {
 private final GeminiEmbeddingService service=new GeminiEmbeddingService("");
 @Test void vectorRequiresExactly768Dimensions(){assertThatThrownBy(()->service.toPgVector(Collections.nCopies(767,0.1))).isInstanceOf(IllegalArgumentException.class);assertThat(service.toPgVector(Collections.nCopies(768,0.1))).startsWith("[").endsWith("]");}
}
