package com.roommatefinder.services;

import com.roommatefinder.dtos.CreateUserRequest;
import com.roommatefinder.dtos.DeleteUserRequest;
import com.roommatefinder.dtos.UpdatePasswordRequest;
import com.roommatefinder.dtos.UserDto;
import com.roommatefinder.entities.User;
import com.roommatefinder.exceptions.UserNotFoundException;
import com.roommatefinder.exceptions.WrongPasswordException;
import com.roommatefinder.mappers.UserMapper;
import com.roommatefinder.repositories.ProfileRepository;
import com.roommatefinder.repositories.UserRepository;
import com.roommatefinder.dtos.LoginRequest;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Provides business operations for managing users and their accounts.
 */
@Service
@AllArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final ProfileRepository profileRepository;
    private final ProfileService profileService;

    /**
     * Retrieves a user by ID.
     *
     * @param userId ID of the user
     * @return the user as a DTO
     * @throws UserNotFoundException if no user has the requested ID
     */
    public UserDto getUser(Long userId) {
        var user = findUser(userId);
        return userMapper.toDto(user);
    }

    /**
     * Retrieves all users.
     *
     * @return all users as DTOs
     */
    public List<UserDto> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(userMapper::toDto)
                .toList();
    }

    /**
     * Creates and saves a user from the supplied data.
     *
     * @param request fields for the new user
     * @return the created user as a DTO
     */
    public UserDto createUser(CreateUserRequest request) {
        var user = userMapper.toEntity(request);
        return userMapper.toDto(userRepository.save(user));
    }

    /**
     * Deletes a user and any profile they own after verifying the supplied password.
     *
     * @param request user ID and password used to authorize deletion
     * @throws UserNotFoundException if no user has the requested ID
     * @throws WrongPasswordException if the supplied password does not match the saved password
     */
    @Transactional
    public void deleteUser(DeleteUserRequest request) {
        var userId = request.getUserId();
        var user = findUser(userId);
        // request must match saved user password to delete
        if (! request.getPassword().equals(user.getPassword())) {
            throw new WrongPasswordException();
        }
        // Delete the user profile if one exists
        if (profileRepository.findById(userId).isPresent()) {
            profileService.deleteProfile(userId);
        }
        userRepository.delete(user);
    }

    /**
     * Updates a user's username and email.
     *
     * @param request user ID and updated user fields
     * @return the updated user as a DTO
     * @throws UserNotFoundException if no user has the requested ID
     */
    @Transactional
    public UserDto updateUser(UserDto request) {
        var user = findUser(request.getUserId());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        return userMapper.toDto(userRepository.save(user));
    }

    /**
     * Updates a user's password after verifying the current password.
     *
     * @param request user ID, current password, and new password
     * @throws UserNotFoundException if no user has the requested ID
     * @throws WrongPasswordException if the current password does not match the saved password
     */
    @Transactional
    public void updatePassword(UpdatePasswordRequest request) {
        var user = findUser(request.getUserId());
        if (request.getOldPassword().equals(user.getPassword())) {
            user.setPassword(request.getNewPassword());
            userRepository.save(user);
        } else {
            throw new WrongPasswordException();
        }
    }

    /**
     * Finds a user entity by ID.
     *
     * @param userId ID of the user
     * @return the matching user entity
     * @throws UserNotFoundException if no user has the requested ID
     */
    public User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));
    }


    public UserDto login(LoginRequest request) {
        var user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        if (!request.getPassword().equals(user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        return userMapper.toDto(user);
    }

}
