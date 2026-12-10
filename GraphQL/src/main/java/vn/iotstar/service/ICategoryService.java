package vn.iotstar.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;

import vn.iotstar.entity.Category;

public interface ICategoryService {
	List<Category> findAll();

	Optional<Category> findById(Long id);

	Optional<Category> findByCategoryName(String name);

	Category save(Category entity);

	void deleteById(Long id);

	Page<Category> search(String keyword, int page, int size);

	long count();
}
