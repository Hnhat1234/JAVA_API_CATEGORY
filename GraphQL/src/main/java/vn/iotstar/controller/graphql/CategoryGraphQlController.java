package vn.iotstar.controller.graphql;

import java.util.List;

import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import vn.iotstar.entity.Category;
import vn.iotstar.model.CategoryInput;
import vn.iotstar.model.PageResult;
import vn.iotstar.service.ICategoryService;

@Controller
public class CategoryGraphQlController {

	private final ICategoryService categoryService;

	public CategoryGraphQlController(ICategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@QueryMapping
	public List<Category> categories() {
		return categoryService.findAll();
	}

	@QueryMapping
	public Category category(@Argument Long categoryId) {
		return categoryService.findById(categoryId).orElse(null);
	}

	@QueryMapping
	public PageResult<Category> categoriesPage(@Argument String search,
			@Argument Integer page, @Argument Integer size) {
		int pageNumber = page == null ? 0 : Math.max(page, 0);
		int pageSize = size == null || size <= 0 ? 5 : size;
		return PageResult.of(categoryService.search(search, pageNumber, pageSize));
	}

	@MutationMapping
	public Category createCategory(@Argument CategoryInput input) {
		if (input == null) {
			throw new IllegalArgumentException("Thiếu dữ liệu danh mục");
		}
		if (categoryService.findByCategoryName(input.getCategoryName()).isPresent()) {
			throw new IllegalArgumentException("Danh mục đã tồn tại trong hệ thống");
		}
		Category category = new Category();
		category.setCategoryName(input.getCategoryName());
		category.setIcon(input.getIcon());
		return categoryService.save(category);
	}

	@MutationMapping
	public Category updateCategory(@Argument Long categoryId, @Argument CategoryInput input) {
		if (input == null) {
			throw new IllegalArgumentException("Thiếu dữ liệu danh mục");
		}
		Category category = categoryService.findById(categoryId)
				.orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục #" + categoryId));
		category.setCategoryName(input.getCategoryName());
		if (input.getIcon() != null && !input.getIcon().isBlank()) {
			category.setIcon(input.getIcon());
		}
		return categoryService.save(category);
	}

	@MutationMapping
	public Boolean deleteCategory(@Argument Long categoryId) {
		if (categoryService.findById(categoryId).isEmpty()) {
			throw new IllegalArgumentException("Không tìm thấy danh mục #" + categoryId);
		}
		categoryService.deleteById(categoryId);
		return true;
	}
}
