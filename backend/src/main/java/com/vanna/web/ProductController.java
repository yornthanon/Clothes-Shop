package com.vanna.web;

import com.vanna.service.ProductService;
import com.vanna.web.dto.ProductDtos;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductDtos.ProductResponse> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String q
    ) {
        return productService.list(category, gender, q);
    }

    @GetMapping("/featured")
    public List<ProductDtos.ProductResponse> featured() {
        return productService.featured();
    }

    @GetMapping("/{idOrSlug}")
    public ProductDtos.ProductResponse get(@PathVariable String idOrSlug) {
        if (idOrSlug.matches("\\d+")) {
            return productService.getById(Long.parseLong(idOrSlug));
        }
        return productService.getBySlug(idOrSlug);
    }
}
