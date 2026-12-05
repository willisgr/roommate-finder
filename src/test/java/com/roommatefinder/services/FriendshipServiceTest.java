package com.roommatefinder.services;

import com.roommatefinder.dtos.CreateFriendshipDto;
import com.roommatefinder.dtos.FriendshipDto;
import com.roommatefinder.entities.Friendship;
import com.roommatefinder.entities.User;
import com.roommatefinder.exceptions.FriendshipAlreadyExistsException;
import com.roommatefinder.exceptions.FriendshipNotFoundException;
import com.roommatefinder.exceptions.UserNotFoundException;
import com.roommatefinder.mappers.FriendshipMapper;
import com.roommatefinder.repositories.FriendshipRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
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
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FriendshipServiceTest {
    @Mock
    private UserService userService;

    @Mock
    private FriendshipMapper friendshipMapper;

    @Mock
    private FriendshipRepository friendshipRepository;

    @InjectMocks
    private FriendshipService friendshipService;

    @Test
    void getUserFriendshipsIncludesIncomingRequests() {
        User user = new User();
        Friendship friendship = new Friendship();
        FriendshipDto expected = new FriendshipDto(1L, 20L, 10L, "PENDING");

        when(userService.findUser(10L)).thenReturn(user);
        when(friendshipRepository.findByUser_IdOrFriend_Id(10L, 10L))
                .thenReturn(List.of(friendship));
        when(friendshipMapper.toDtoList(List.of(friendship)))
                .thenReturn(List.of(expected));

        List<FriendshipDto> actual = friendshipService.getUserFriendships(10L);

        assertEquals(List.of(expected), actual);
        verify(friendshipRepository).findByUser_IdOrFriend_Id(10L, 10L);
        verify(friendshipMapper).toDtoList(List.of(friendship));
    }

    @Test
    void getUserFriendshipsThrowsWhenUserDoesNotExist() {
        when(userService.findUser(10L))
                .thenThrow(new UserNotFoundException(10L));

        assertThrows(UserNotFoundException.class,
                () -> friendshipService.getUserFriendships(10L));

        verifyNoInteractions(friendshipMapper);
    }

    @Test
    void createFriendshipAssociatesAndSavesSingleRecord() {
        CreateFriendshipDto request = new CreateFriendshipDto(10L, 20L, "PENDING");
        User user = new User();
        User friend = new User();
        Friendship friendship = new Friendship();
        FriendshipDto expected = new FriendshipDto(1L, 10L, 20L, "PENDING");

        when(userService.findUser(10L)).thenReturn(user);
        when(userService.findUser(20L)).thenReturn(friend);
        when(friendshipRepository.existsByUserIdAndFriendId(10L, 20L)).thenReturn(false);
        when(friendshipRepository.existsByUserIdAndFriendId(20L, 10L)).thenReturn(false);
        when(friendshipMapper.toEntity(request)).thenReturn(friendship);
        when(friendshipRepository.saveAndFlush(friendship)).thenReturn(friendship);
        when(friendshipMapper.toDto(friendship)).thenReturn(expected);

        FriendshipDto actual = friendshipService.createFriendship(request);

        assertSame(expected, actual);
        assertSame(user, friendship.getUser());
        assertSame(friend, friendship.getFriend());
        assertEquals(List.of(friendship), user.getFriendshipList());
        assertEquals(List.of(), friend.getFriendshipList());
        verify(friendshipRepository).saveAndFlush(friendship);
    }

    @Test
    void createFriendshipThrowsWhenUserDoesNotExist() {
        CreateFriendshipDto request = new CreateFriendshipDto(10L, 20L, "PENDING");
        when(userService.findUser(10L))
                .thenThrow(new UserNotFoundException(10L));

        assertThrows(UserNotFoundException.class,
                () -> friendshipService.createFriendship(request));

        verifyNoInteractions(friendshipMapper, friendshipRepository);
    }

    @Test
    void createFriendshipRejectsRequestsToSelf() {
        CreateFriendshipDto request = new CreateFriendshipDto(10L, 10L, "PENDING");

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> friendshipService.createFriendship(request));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(userService, friendshipMapper, friendshipRepository);
    }

    @Test
    void createFriendshipThrowsWhenFriendDoesNotExist() {
        CreateFriendshipDto request = new CreateFriendshipDto(10L, 20L, "PENDING");
        when(userService.findUser(10L)).thenReturn(new User());
        when(userService.findUser(20L))
                .thenThrow(new UserNotFoundException(20L));

        assertThrows(UserNotFoundException.class,
                () -> friendshipService.createFriendship(request));

        verifyNoInteractions(friendshipMapper, friendshipRepository);
    }

    @Test
    void createFriendshipThrowsWhenFriendshipAlreadyExists() {
        CreateFriendshipDto request = new CreateFriendshipDto(10L, 20L, "PENDING");
        when(userService.findUser(10L)).thenReturn(new User());
        when(userService.findUser(20L)).thenReturn(new User());
        when(friendshipRepository.existsByUserIdAndFriendId(10L, 20L)).thenReturn(true);

        assertThrows(FriendshipAlreadyExistsException.class,
                () -> friendshipService.createFriendship(request));

        verifyNoInteractions(friendshipMapper);
    }

    @Test
    void createFriendshipThrowsWhenReverseFriendshipAlreadyExists() {
        CreateFriendshipDto request = new CreateFriendshipDto(10L, 20L, "PENDING");
        when(userService.findUser(10L)).thenReturn(new User());
        when(userService.findUser(20L)).thenReturn(new User());
        when(friendshipRepository.existsByUserIdAndFriendId(10L, 20L)).thenReturn(false);
        when(friendshipRepository.existsByUserIdAndFriendId(20L, 10L)).thenReturn(true);

        assertThrows(FriendshipAlreadyExistsException.class,
                () -> friendshipService.createFriendship(request));

        verifyNoInteractions(friendshipMapper);
    }

    @Test
    void updateFriendshipStatusUpdatesAndSavesExistingFriendship() {
        Friendship friendship = new Friendship();
        Friendship saved = new Friendship();
        FriendshipDto request = new FriendshipDto(1L, 10L, 20L, "ACCEPTED");
        FriendshipDto expected = new FriendshipDto(1L, 10L, 20L, "ACCEPTED");

        when(friendshipRepository.findById(1L)).thenReturn(Optional.of(friendship));
        when(friendshipRepository.save(friendship)).thenReturn(saved);
        when(friendshipMapper.toDto(saved)).thenReturn(expected);

        FriendshipDto actual = friendshipService.updateFriendshipStatus(request);

        assertSame(expected, actual);
        assertEquals("ACCEPTED", friendship.getStatus());
        verify(friendshipRepository).save(friendship);
    }

    @Test
    void updateFriendshipStatusThrowsWhenFriendshipDoesNotExist() {
        FriendshipDto request = new FriendshipDto(1L, 10L, 20L, "ACCEPTED");
        when(friendshipRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(FriendshipNotFoundException.class,
                () -> friendshipService.updateFriendshipStatus(request));

        verify(friendshipRepository, never()).save(org.mockito.ArgumentMatchers.any(Friendship.class));
        verifyNoInteractions(friendshipMapper);
    }

    @Test
    void deleteFriendshipDeletesExistingFriendship() {
        Friendship friendship = new Friendship();
        when(friendshipRepository.findById(1L)).thenReturn(Optional.of(friendship));

        friendshipService.deleteFriendship(1L);

        verify(friendshipRepository).delete(friendship);
    }

    @Test
    void deleteFriendshipThrowsWhenFriendshipDoesNotExist() {
        when(friendshipRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(FriendshipNotFoundException.class,
                () -> friendshipService.deleteFriendship(1L));

        verify(friendshipRepository, never()).delete(org.mockito.ArgumentMatchers.any(Friendship.class));
    }

    @Test
    void findFriendshipReturnsExistingFriendship() {
        Friendship friendship = new Friendship();
        when(friendshipRepository.findById(1L)).thenReturn(Optional.of(friendship));

        Friendship actual = friendshipService.findFriendship(1L);

        assertSame(friendship, actual);
    }

    @Test
    void findFriendshipThrowsWhenFriendshipDoesNotExist() {
        when(friendshipRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(FriendshipNotFoundException.class,
                () -> friendshipService.findFriendship(1L));
    }
}
