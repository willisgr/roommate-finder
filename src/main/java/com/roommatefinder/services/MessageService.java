package com.roommatefinder.services;

import com.roommatefinder.dtos.MessageResponse;
import com.roommatefinder.dtos.SendMessageRequest;
import com.roommatefinder.exceptions.EmptyMessageException;
import com.roommatefinder.exceptions.MessageNotFoundException;
import com.roommatefinder.mappers.MessageMapper;
import com.roommatefinder.repositories.MessageRepository;
import com.roommatefinder.repositories.UserRepository;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Provides business operations for sending and retrieving user messages.
 */
@Service
@AllArgsConstructor
public class MessageService {
    private final MessageRepository messageRepository;
    private final UserService userService;
    private final MessageMapper messageMapper;
    private final UserRepository userRepository;

    /**
     * Retrieves a message by its ID.
     *
     * @param id ID of the message
     * @return the message as a response DTO
     * @throws MessageNotFoundException if no message has the requested ID
     */
    public MessageResponse getMessageById(Long id) {
        return messageMapper.toDto(messageRepository.findById(id).orElseThrow(() ->
                new MessageNotFoundException(id)));
    }

    /**
     * Sends a non-blank message from one existing user to another.
     *
     * @param request sender, recipient, and message content
     * @return the sent message as a response DTO
     * @throws EmptyMessageException if the message content is null or blank
     */
    @Transactional
    public MessageResponse sendMessage(SendMessageRequest request) {
        if (request.getMessageContent() == null || request.getMessageContent().isBlank()) {
            throw new EmptyMessageException();
        }
        var sender = userService.findUser(request.getSenderId());
        var recipient = userService.findUser(request.getRecipientId());

        var message = messageMapper.toEntity(request);
        sender.sendMessage(recipient, message);
        userRepository.save(sender);
        userRepository.save(recipient);

        return messageMapper.toDto(message);
    }

    /**
     * Retrieves the messages received by a user.
     *
     * @param userId ID of the recipient
     * @return incoming messages as response DTOs
     */
    public List<MessageResponse> getIncomingMessagesByUser(Long userId) {
        var user = userService.findUser(userId);
        return messageMapper.toDtoList(user.getIncomingMessages());
    }

    /**
     * Retrieves the messages sent by a user.
     *
     * @param userId ID of the sender
     * @return outgoing messages as response DTOs
     */
    public List<MessageResponse> getOutgoingMessagesByUser(Long userId) {
        var user = userService.findUser(userId);
        return messageMapper.toDtoList(user.getOutgoingMessages());
    }

}
