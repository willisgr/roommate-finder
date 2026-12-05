package com.roommatefinder.controllers;

import com.roommatefinder.dtos.CreateFriendshipDto;
import com.roommatefinder.dtos.FriendshipDto;
import com.roommatefinder.dtos.UpdateFriendshipStatusDto;
import com.roommatefinder.services.FriendshipService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/**
 * HTTP endpoints for managing user friendships.
 */
@AllArgsConstructor
@RestController
@RequestMapping("/friendships")
public class FriendshipController {

    private final FriendshipService friendshipService;

    /**
     * Returns the friendships associated with a user.
     *
     * @param id ID of the user
     * @return the user's friendships
     */
    @GetMapping("/{id}")
    public ResponseEntity<Iterable<FriendshipDto>> getUserFriendships(@PathVariable Long id) {
        return ResponseEntity.ok(friendshipService.getUserFriendships(id));
    }

    /**
     * Creates a friendship between two existing users. The request supplies the user and friend
     * IDs; {@code status} defaults to {@code PENDING} when omitted. A friendship already present
     * in either direction cannot be created again.
     *
     * @param request body containing {@code userId}, {@code friendId}, and optionally {@code status}
     * @return the created friendship, including its ID and status, with HTTP 201
     */
    @PostMapping()
    public ResponseEntity<FriendshipDto> createFriendship(@RequestBody CreateFriendshipDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(friendshipService.createFriendship(request));
    }

    /**
     * Replaces the status of an existing friendship. The service selects the friendship by
     * {@code id} and applies {@code status}; {@code userId} and {@code friendId} are present in
     * the request DTO but are not used for this update.
     *
     * @param request body containing {@code id}, {@code userId}, {@code friendId}, and {@code status}
     * @return the updated friendship DTO with HTTP 200
     */
    @PutMapping
    public ResponseEntity<FriendshipDto> updateFriendshipStatus(
            @RequestBody UpdateFriendshipStatusDto request) {
        return ResponseEntity.ok(
                friendshipService.updateFriendshipStatus(request));
    }

    /**
     * Deletes a friendship.
     *
     * @param id ID of the friendship to delete
     * @return an empty HTTP 204 response
     */
    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFriendship(@PathVariable Long id) {
        friendshipService.deleteFriendship(id);
        return ResponseEntity.noContent().build();
    }
}