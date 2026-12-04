package com.vanna.service;

import com.vanna.domain.Category;
import com.vanna.domain.Gender;
import com.vanna.domain.Product;
import com.vanna.domain.ProductVariant;
import com.vanna.repository.CategoryRepository;
import com.vanna.repository.ProductRepository;
import com.vanna.web.dto.ProductDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.ProductResponse> listAll() {
        return productRepository.findAllWithCategory().stream().map(ProductMapper::toListResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.ProductResponse> list(String categorySlug, String gender, String q) {
        return productRepository.findAllActive().stream()
                .filter((product) -> matchesCategory(product, categorySlug))
                .filter((product) -> matchesGender(product, gender))
                .filter((product) -> matchesQuery(product, q))
                .map(ProductMapper::toResponse)
                .toList();
    }

    private boolean matchesCategory(Product product, String categorySlug) {
        if (categorySlug == null || categorySlug.isBlank()) {
            return true;
        }
        return product.getCategory() != null && categorySlug.equalsIgnoreCase(product.getCategory().getSlug());
    }

    private boolean matchesGender(Product product, String gender) {
        if (gender == null || gender.isBlank()) {
            return true;
        }
        Gender requested;
        try {
            requested = Gender.valueOf(gender.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return true;
        }
        if (product.getGender() == requested) {
            return true;
        }
        return (requested == Gender.MEN || requested == Gender.WOMEN) && product.getGender() == Gender.UNISEX;
    }

    private boolean matchesQuery(Product product, String q) {
        if (q == null || q.isBlank()) {
            return true;
        }
        String needle = q.trim().toLowerCase();
        return product.getName().toLowerCase().contains(needle)
                || (product.getDescription() != null && product.getDescription().toLowerCase().contains(needle));
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.ProductResponse> featured() {
        return productRepository.findFeaturedActive().stream()
                .map(ProductMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDtos.ProductResponse getById(Long id) {
        Product product = productRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        return ProductMapper.toResponse(product);
    }

    @Transactional(readOnly = true)
    public ProductDtos.ProductResponse getBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        return ProductMapper.toResponse(product);
    }

    @Transactional
    public ProductDtos.ProductResponse create(ProductDtos.ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        String slug = resolveSlug(request.slug(), request.name(), null);
        Product product = Product.builder()
                .name(request.name().trim())
                .slug(slug)
                .description(request.description())
                .price(request.price())
                .imageUrl(request.imageUrl())
                .gender(request.gender())
                .category(category)
                .featured(request.featured())
                .active(request.active())
                .build();
        applyVariants(product, request.variants());
        return ProductMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductDtos.ProductResponse update(Long id, ProductDtos.ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        product.setName(request.name().trim());
        product.setSlug(resolveSlug(request.slug(), request.name(), product.getId()));
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());
        product.setGender(request.gender());
        product.setCategory(category);
        product.setFeatured(request.featured());
        product.setActive(request.active());
        product.getVariants().clear();
        applyVariants(product, request.variants());
        return ProductMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new IllegalArgumentException("Product not found");
        }
        productRepository.deleteById(id);
    }

    private void applyVariants(Product product, List<ProductDtos.VariantRequest> variants) {
        if (variants == null) {
            return;
        }
        for (ProductDtos.VariantRequest variantRequest : variants) {
            ProductVariant variant = ProductVariant.builder()
                    .size(variantRequest.size().trim())
                    .color(variantRequest.color().trim())
                    .stock(variantRequest.stock())
                    .build();
            product.addVariant(variant);
        }
    }

    private String resolveSlug(String requested, String name, Long currentId) {
        String base = (requested == null || requested.isBlank()) ? SlugUtils.slugify(name) : SlugUtils.slugify(requested);
        String candidate = base;
        int i = 1;
        while (true) {
            var existing = productRepository.findBySlug(candidate);
            if (existing.isEmpty() || (currentId != null && existing.get().getId().equals(currentId))) {
                return candidate;
            }
            candidate = base + "-" + i++;
        }
    }
}
