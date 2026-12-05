package com.roommatefinder.services;

import com.roommatefinder.dtos.CreateFriendshipDto;
import com.roommatefinder.dtos.FriendshipDto;
import com.roommatefinder.entities.Friendship;
import com.roommatefinder.exceptions.FriendshipAlreadyExistsException;
import com.roommatefinder.exceptions.FriendshipNotFoundException;
import com.roommatefinder.mappers.FriendshipMapper;
import com.roommatefinder.repositories.FriendshipRepository;
import com.roommatefinder.repositories.UserRepository;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Provides business operations for creating, retrieving, updating, and deleting friendships.
 */
@Service
@AllArgsConstructor
public class FriendshipService {
    private final UserService userService;
    private final FriendshipMapper friendshipMapper;
    private final FriendshipRepository friendshipRepository;
    private final UserRepository userRepository;

    /**
     * Retrieves all friendships associated with a user.
     *
     * @param userId ID of the user
     * @return the user's friendships as DTOs
     */
    public List<FriendshipDto> getUserFriendships(Long userId) {
        var user = userService.findUser(userId);
        return friendshipMapper.toDtoList(user.getFriendshipList());
    }

    /**
     * Creates a friendship after verifying both users exist and the relationship is not duplicated.
     *
     * @param request IDs of the users in the friendship
     * @return the created friendship as a DTO
     * @throws FriendshipAlreadyExistsException if the friendship exists in either direction
     */
    @Transactional
    public FriendshipDto createFriendship(CreateFriendshipDto request) {
        // check if both users exist or throw not found exception
        var user = userService.findUser(request.getUserId());
        var friend = userService.findUser(request.getFriendId());

        // check if the friendship to create already exists
        if (friendshipRepository.existsByUserIdAndFriendId(request.getUserId(), request.getFriendId())) {
            throw new FriendshipAlreadyExistsException(request.getUserId(), request.getFriendId());
        }
        if (friendshipRepository.existsByUserIdAndFriendId(request.getFriendId(), request.getUserId())) {
            throw new FriendshipAlreadyExistsException(request.getFriendId(), request.getUserId());
        }

        var friendship = friendshipMapper.toEntity(request);
        friendship.setUser(user);
        friendship.setFriend(friend);
        user.addFriendship(friendship);
        userRepository.save(user);
        return friendshipMapper.toDto(friendship);
    }

    /**
     * Changes the status of an existing friendship.
     *
     * @param request friendship ID and the new status
     * @return the updated friendship as a DTO
     * @throws FriendshipNotFoundException if no friendship has the requested ID
     */
    @Transactional
    public FriendshipDto updateFriendshipStatus(FriendshipDto request) {
        var friendship = findFriendship(request.getId());
        friendship.setStatus(request.getStatus());
        var saved = friendshipRepository.save(friendship);
        return friendshipMapper.toDto(saved);
    }

    /**
     * Deletes a friendship.
     *
     * @param id ID of the friendship to delete
     * @throws FriendshipNotFoundException if no friendship has the requested ID
     */
    public void deleteFriendship(Long id) {
        friendshipRepository.delete(findFriendship(id));
    }

    /**
     * Finds a friendship by its ID.
     *
     * @param id ID of the friendship
     * @return the matching friendship entity
     * @throws FriendshipNotFoundException if no friendship has the requested ID
     */
    public Friendship findFriendship(Long id) {
        return friendshipRepository.findById(id).orElseThrow(() ->
                new FriendshipNotFoundException(id));
    }


}
