package com.roommatefinder.services;

import com.roommatefinder.dtos.ProfileDto;
import com.roommatefinder.entities.Profile;
import com.roommatefinder.entities.User;
import com.roommatefinder.exceptions.ProfileAlreadyExistsException;
import com.roommatefinder.exceptions.ProfileNotFoundException;
import com.roommatefinder.exceptions.UserNotFoundException;
import com.roommatefinder.mappers.ProfileMapper;
import com.roommatefinder.repositories.ProfileRepository;
import com.roommatefinder.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {
    @Mock
    private ProfileRepository profileRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProfileMapper profileMapper;

    @InjectMocks
    private ProfileService profileService;

    @Test
    void getProfileReturnsMappedProfile() {
        Long userId = 1L;
        Profile profile = new Profile();
        ProfileDto expected = new ProfileDto();
        when(profileRepository.findById(userId)).thenReturn(Optional.of(profile));
        when(profileMapper.toDto(profile)).thenReturn(expected);

        ProfileDto actual = profileService.getProfile(userId);

        assertSame(expected, actual);
        verify(profileMapper).toDto(profile);
    }

    @Test
    void getProfileThrowsWhenProfileDoesNotExist() {
        Long userId = 1L;
        when(profileRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(ProfileNotFoundException.class, () -> profileService.getProfile(userId));

        verifyNoInteractions(profileMapper);
    }

    @Test
    void createProfileAssociatesAndSavesProfileForExistingUser() {
        Long userId = 1L;
        ProfileDto data = new ProfileDto();
        data.setUserId(userId);
        User user = new User();
        Profile profile = new Profile();
        ProfileDto expected = new ProfileDto();
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(profileRepository.existsById(userId)).thenReturn(false);
        when(profileMapper.toEntity(data)).thenReturn(profile);
        when(profileMapper.toDto(profile)).thenReturn(expected);

        ProfileDto actual = profileService.createProfile(data);

        assertSame(expected, actual);
        assertSame(user, profile.getUser());
        verify(profileRepository).save(profile);
    }

    @Test
    void createProfileThrowsWhenUserDoesNotExist() {
        Long userId = 1L;
        ProfileDto data = new ProfileDto();
        data.setUserId(userId);
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class, () -> profileService.createProfile(data));

        verifyNoInteractions(profileMapper);
        verify(profileRepository, never()).save(any());
    }

    @Test
    void createProfileThrowsWhenProfileAlreadyExists() {
        Long userId = 1L;
        ProfileDto data = new ProfileDto();
        data.setUserId(userId);
        when(userRepository.findById(userId)).thenReturn(Optional.of(new User()));
        when(profileRepository.existsById(userId)).thenReturn(true);

        assertThrows(ProfileAlreadyExistsException.class, () -> profileService.createProfile(data));

        verifyNoInteractions(profileMapper);
        verify(profileRepository, never()).save(any());
    }

    @Test
    void updateProfileUpdatesAndSavesExistingProfile() {
        Long userId = 1L;
        ProfileDto data = new ProfileDto();
        data.setUserId(userId);
        Profile profile = new Profile();
        ProfileDto expected = new ProfileDto();
        when(profileRepository.findById(userId)).thenReturn(Optional.of(profile));
        when(profileMapper.toDto(profile)).thenReturn(expected);

        ProfileDto actual = profileService.updateProfile(data);

        assertSame(expected, actual);
        verify(profileMapper).update(data, profile);
        verify(profileRepository).save(profile);
    }

    @Test
    void updateProfileThrowsWhenProfileDoesNotExist() {
        Long userId = 1L;
        ProfileDto data = new ProfileDto();
        data.setUserId(userId);
        when(profileRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(ProfileNotFoundException.class, () -> profileService.updateProfile(data));

        verifyNoInteractions(profileMapper);
        verify(profileRepository, never()).save(any());
    }

    @Test
    void deleteProfileDeletesExistingProfile() {
        Long userId = 1L;
        Profile profile = new Profile();
        when(profileRepository.findById(userId)).thenReturn(Optional.of(profile));

        profileService.deleteProfile(userId);

        verify(profileRepository).delete(profile);
    }

    @Test
    void deleteProfileThrowsWhenProfileDoesNotExist() {
        Long userId = 1L;
        when(profileRepository.findById(userId)).thenReturn(Optional.empty());

        assertThrows(ProfileNotFoundException.class, () -> profileService.deleteProfile(userId));

        verify(profileRepository, never()).delete(any(Profile.class));
    }
}
