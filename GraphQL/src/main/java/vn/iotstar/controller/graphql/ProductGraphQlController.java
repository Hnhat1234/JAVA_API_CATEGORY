package vn.iotstar.controller.graphql;

import java.util.List;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import vn.iotstar.entity.Product;
import vn.iotstar.model.PageResult;
import vn.iotstar.model.ProductInput;
import vn.iotstar.service.ICategoryService;
import vn.iotstar.service.IProductService;

@Controller
public class ProductGraphQlController {

	private final IProductService productService;
	private final ICategoryService categoryService;

	public ProductGraphQlController(IProductService productService, ICategoryService categoryService) {
		this.productService = productService;
		this.categoryService = categoryService;
	}

	@QueryMapping
	public List<Product> products() {
		return productService.findAll();
	}

	@QueryMapping
	public List<Product> productsSortedByPrice() {
		return productService.findAllByOrderByUnitPriceAsc();
	}

	@QueryMapping
	public List<Product> productsByCategory(@Argument Long categoryId) {
		return productService.findByCategoryId(categoryId);
	}

	@QueryMapping
	public Product product(@Argument Long productId) {
		return productService.findById(productId).orElse(null);
	}

	@QueryMapping
	public PageResult<Product> productsPage(@Argument String search,
			@Argument Integer page, @Argument Integer size) {
		int pageNumber = page == null ? 0 : Math.max(page, 0);
		int pageSize = size == null || size <= 0 ? 5 : size;
		return PageResult.of(productService.search(search, pageNumber, pageSize));
	}

	@MutationMapping
	public Product createProduct(@Argument ProductInput input) {
		Product product = new Product();
		applyInput(product, input);
		return productService.save(product);
	}

	@MutationMapping
	public Product updateProduct(@Argument Long productId, @Argument ProductInput input) {
		Product product = productService.findById(productId)
				.orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm #" + productId));
		applyInput(product, input);
		return productService.save(product);
	}

	@MutationMapping
	public Boolean deleteProduct(@Argument Long productId) {
		if (productService.findById(productId).isEmpty()) {
			throw new IllegalArgumentException("Không tìm thấy sản phẩm #" + productId);
		}
		productService.deleteById(productId);
		return true;
	}

	private void applyInput(Product product, ProductInput input) {
		if (input == null) {
			throw new IllegalArgumentException("Thiếu dữ liệu sản phẩm");
		}
		var category = categoryService.findById(input.getCategoryId())
				.orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục #" + input.getCategoryId()));
		product.setProductName(input.getProductName());
		product.setQuantity(input.getQuantity());
		product.setUnitPrice(input.getUnitPrice());
		product.setImages(input.getImages());
		product.setDescription(input.getDescription());
		product.setDiscount(input.getDiscount());
		product.setStatus(input.getStatus() == null ? (short) 1 : input.getStatus().shortValue());
		product.setCategory(category);
	}
}
