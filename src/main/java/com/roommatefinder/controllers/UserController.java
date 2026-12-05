package com.roommatefinder.controllers;


import com.roommatefinder.dtos.CreateUserRequest;
import com.roommatefinder.dtos.DeleteUserRequest;
import com.roommatefinder.dtos.UpdatePasswordRequest;
import com.roommatefinder.dtos.UserDto;
import com.roommatefinder.dtos.LoginRequest;
import com.roommatefinder.services.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * HTTP endpoints for managing user accounts.
 */
@AllArgsConstructor
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    /**
     * Returns all users.
     *
     * @return all users as DTOs
     */
    @GetMapping()
    public ResponseEntity<Iterable<UserDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    /**
     * Returns a user by ID.
     *
     * @param id ID of the user
     * @return the requested user
     */
    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUser(id));
    }

    /**
     * Creates a user account from the supplied username, email address, and password.
     *
     * @param request body containing {@code username}, {@code email}, and {@code password}
     * @return the created user DTO with HTTP 201
     */
    @PostMapping
    public ResponseEntity<UserDto> createUser(@RequestBody CreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(request));
    }


    @PostMapping("/login")
    public ResponseEntity<UserDto> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(userService.login(request));
    }


    /**
     * Updates the username and email address of the identified user. This operation does not
     * change the user's password.
     *
     * @param request body containing {@code userId}, {@code username}, and {@code email}
     * @return the updated user DTO with HTTP 200
     */
    @PutMapping
    public ResponseEntity<UserDto> updateUser(@RequestBody UserDto request) {
        return ResponseEntity.ok(userService.updateUser(request));
    }

    /**
     * Changes a user's password after checking the supplied current password against the account.
     *
     * @param request body containing {@code userId}, {@code oldPassword}, and {@code newPassword}
     * @return an empty HTTP 204 response when the password is changed
     */
    @PutMapping("/update-password")
    public ResponseEntity<Void> updatePassword(@RequestBody UpdatePasswordRequest request) {
        userService.updatePassword(request);
        return ResponseEntity.noContent().build();
    }

    /**
     * Deletes a user account after validating the supplied password. Any profile belonging to the
     * user is also deleted.
     *
     * @param request body containing {@code userId} and {@code password}
     * @return an empty HTTP 204 response when the account is deleted
     */
    @DeleteMapping
    public ResponseEntity<Void> deleteUser(@RequestBody DeleteUserRequest request) {
        userService.deleteUser(request);
        return ResponseEntity.noContent().build();
    }
}
