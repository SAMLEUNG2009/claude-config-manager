# Spring Boot Patterns

## 分层架构
controller/ -> service/ -> repository/ -> entity/

## 依赖注入
```java
@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository repo;

    public User findById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new NotFoundException("User not found"));
    }
}
```

## JPA 查询
```java
@Query("SELECT u FROM User u WHERE u.email = :email")
Optional<User> findByEmail(@Param("email") String email);
```

## 最佳实践
- 使用 @Transactional 管理事务
- 使用 @Valid 验证请求
- 使用 MapStruct 映射 DTO
- 使用 Spring Security 处理认证