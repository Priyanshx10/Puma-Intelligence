package com.pumaintelligence.commerce.cart;
import java.util.Map;
import java.util.UUID;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1/cart")
public class CartController {
 private final CartService carts;
 public CartController(CartService carts){this.carts=carts;}
 public record AddItemRequest(@NotBlank String slug,@NotBlank String size,@Min(1) @Max(20) int quantity){}
 @GetMapping public Map<String,Object> get(@AuthenticationPrincipal Jwt jwt){return carts.getCart(UUID.fromString(jwt.getSubject()));}
 @PostMapping("/items") @ResponseStatus(HttpStatus.CREATED)
 public Map<String,Object> add(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody AddItemRequest request){return carts.addItem(UUID.fromString(jwt.getSubject()),request.slug(),request.size(),request.quantity());}
}
