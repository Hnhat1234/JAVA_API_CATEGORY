package vn.iotstar.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import vn.iotstar.entity.Category;
import vn.iotstar.repository.CategoryRepository;

@Service
public class CategoryServiceImpl implements ICategoryService {

	private final CategoryRepository categoryRepository;

	public CategoryServiceImpl(CategoryRepository categoryRepository) {
		this.categoryRepository = categoryRepository;
	}

	@Override
	public List<Category> findAll() {
		return categoryRepository.findAll(Sort.by("categoryId").ascending());
	}

	@Override
	public Optional<Category> findById(Long id) {
		return categoryRepository.findById(id);
	}

	@Override
	public Optional<Category> findByCategoryName(String name) {
		return categoryRepository.findByCategoryName(name);
	}

	@Override
	public Category save(Category entity) {
		return categoryRepository.save(entity);
	}

	@Override
	public void deleteById(Long id) {
		categoryRepository.deleteById(id);
	}

	@Override
	public Page<Category> search(String keyword, int page, int size) {
		Pageable pageable = PageRequest.of(page, size, Sort.by("categoryId").ascending());
		if (!StringUtils.hasText(keyword)) {
			return categoryRepository.findAll(pageable);
		}
		return categoryRepository.findByCategoryNameContainingIgnoreCase(keyword.trim(), pageable);
	}

	@Override
	public long count() {
		return categoryRepository.count();
	}
}
