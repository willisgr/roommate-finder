package com.roommatefinder.services;

import com.roommatefinder.dtos.CreateUserRequest;
import com.roommatefinder.dtos.DeleteUserRequest;
import com.roommatefinder.dtos.UpdatePasswordRequest;
import com.roommatefinder.dtos.UserDto;
import com.roommatefinder.entities.Profile;
import com.roommatefinder.entities.User;
import com.roommatefinder.exceptions.UserNotFoundException;
import com.roommatefinder.exceptions.WrongPasswordException;
import com.roommatefinder.mappers.UserMapper;
import com.roommatefinder.repositories.ProfileRepository;
import com.roommatefinder.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock
    private UserRepository userRepository;

    @Mock
    private UserMapper userMapper;

    @Mock
    private ProfileRepository profileRepository;

    @Mock
    private ProfileService profileService;

    @InjectMocks
    private UserService userService;

    @Test
    void getUserReturnsMappedUser() {
        Long userId = 1L;
        User user = new User();
        UserDto expected = new UserDto();
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userMapper.toDto(user)).thenReturn(expected);

        UserDto actual = userService.getUser(userId);

        assertSame(expected, actual);
        verify(userMapper).toDto(user);
    }

    @Test
    void getUserThrowsWhenUserDoesNotExist() {
        Long userId = 1L;
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class, () -> userService.getUser(userId));

        verifyNoInteractions(userMapper);
    }

    @Test
    void getAllUsersReturnsMappedUsers() {
        User firstUser = new User();
        User secondUser = new User();
        UserDto firstDto = new UserDto();
        UserDto secondDto = new UserDto();
        when(userRepository.findAll()).thenReturn(List.of(firstUser, secondUser));
        when(userMapper.toDto(firstUser)).thenReturn(firstDto);
        when(userMapper.toDto(secondUser)).thenReturn(secondDto);

        List<UserDto> actual = userService.getAllUsers();

        assertEquals(List.of(firstDto, secondDto), actual);
        verify(userMapper).toDto(firstUser);
        verify(userMapper).toDto(secondUser);
    }

    @Test
    void createUserMapsAndSavesUser() {
        CreateUserRequest request = new CreateUserRequest("username", "email", "password");
        User user = new User();
        User savedUser = new User();
        UserDto expected = new UserDto();
        when(userMapper.toEntity(request)).thenReturn(user);
        when(userRepository.save(user)).thenReturn(savedUser);
        when(userMapper.toDto(savedUser)).thenReturn(expected);

        UserDto actual = userService.createUser(request);

        assertSame(expected, actual);
        verify(userRepository).save(user);
        verify(userMapper).toDto(savedUser);
    }

    @Test
    void deleteUserDeletesProfileAndUserWhenPasswordMatches() {
        Long userId = 1L;
        User user = User.builder().password("password").build();
        DeleteUserRequest request = new DeleteUserRequest(userId, "password");
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(new Profile()));

        userService.deleteUser(request);

        verify(profileService).deleteProfile(userId);
        verify(userRepository).delete(user);
    }

    @Test
    void deleteUserDeletesUserWithoutProfile() {
        Long userId = 1L;
        User user = User.builder().password("password").build();
        DeleteUserRequest request = new DeleteUserRequest(userId, "password");
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.empty());

        userService.deleteUser(request);

        verify(profileService, never()).deleteProfile(anyLong());
        verify(userRepository).delete(user);
    }

    @Test
    void deleteUserThrowsWhenPasswordDoesNotMatch() {
        Long userId = 1L;
        User user = User.builder().password("saved-password").build();
        DeleteUserRequest request = new DeleteUserRequest(userId, "wrong-password");
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        assertThrows(WrongPasswordException.class, () -> userService.deleteUser(request));

        verifyNoInteractions(profileRepository, profileService);
        verify(userRepository, never()).delete(any(User.class));
    }

    @Test
    void deleteUserThrowsWhenUserDoesNotExist() {
        Long userId = 1L;
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> userService.deleteUser(new DeleteUserRequest(userId, "password")));

        verifyNoInteractions(profileRepository, profileService);
        verify(userRepository, never()).delete(any(User.class));
    }

    @Test
    void updateUserUpdatesAndSavesExistingUser() {
        Long userId = 1L;
        User user = User.builder().username("old-name").email("old-email").build();
        UserDto request = new UserDto(userId, "new-name", "new-email");
        UserDto expected = new UserDto();
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);
        when(userMapper.toDto(user)).thenReturn(expected);

        UserDto actual = userService.updateUser(request);

        assertSame(expected, actual);
        assertEquals("new-name", user.getUsername());
        assertEquals("new-email", user.getEmail());
        verify(userRepository).save(user);
    }

    @Test
    void updateUserThrowsWhenUserDoesNotExist() {
        Long userId = 1L;
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> userService.updateUser(new UserDto(userId, "name", "email")));

        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(userMapper);
    }

    @Test
    void updatePasswordSavesNewPasswordWhenOldPasswordMatches() {
        Long userId = 1L;
        User user = User.builder().password("old-password").build();
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        userService.updatePassword(new UpdatePasswordRequest(userId, "old-password", "new-password"));

        assertEquals("new-password", user.getPassword());
        verify(userRepository).save(user);
    }

    @Test
    void updatePasswordThrowsAndDoesNotSaveWhenOldPasswordDoesNotMatch() {
        Long userId = 1L;
        User user = User.builder().password("saved-password").build();
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        assertThrows(WrongPasswordException.class,
                () -> userService.updatePassword(
                        new UpdatePasswordRequest(userId, "wrong-password", "new-password")));

        assertEquals("saved-password", user.getPassword());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updatePasswordThrowsWhenUserDoesNotExist() {
        Long userId = 1L;
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> userService.updatePassword(
                        new UpdatePasswordRequest(userId, "old-password", "new-password")));

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void findUserReturnsExistingUser() {
        Long userId = 1L;
        User expected = new User();
        when(userRepository.findById(userId)).thenReturn(Optional.of(expected));

        User actual = userService.findUser(userId);

        assertSame(expected, actual);
    }

    @Test
    void findUserThrowsWhenUserDoesNotExist() {
        Long userId = 1L;
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class, () -> userService.findUser(userId));
    }
}
