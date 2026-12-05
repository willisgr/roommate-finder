package com.roommatefinder.repositories;

import com.roommatefinder.entities.Friendship;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    boolean existsByUserIdAndFriendId(Long userId, Long friendId);

    List<Friendship> findByUser_IdOrFriend_Id(Long userId, Long friendId);
}