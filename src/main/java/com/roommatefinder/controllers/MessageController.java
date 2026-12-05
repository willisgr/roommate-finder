package com.roommatefinder.controllers;

import com.roommatefinder.dtos.MessageResponse;
import com.roommatefinder.dtos.SendMessageRequest;
import com.roommatefinder.services.MessageService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * HTTP endpoints for retrieving and sending messages.
 */
@AllArgsConstructor
@RestController
@RequestMapping("/messages")
public class MessageController {

    private final MessageService messageService;

    /**
     * Returns a message by ID.
     *
     * @param id ID of the message
     * @return the requested message
     */
    @GetMapping("/{id}")
    public ResponseEntity<MessageResponse> getMessageById(@PathVariable Long id) {
        return ResponseEntity.ok().body(messageService.getMessageById(id));
    }

    /**
     * Returns messages received by a user.
     *
     * @param userId ID of the recipient
     * @return the user's incoming messages
     */
    @GetMapping("/incoming/{userId}")
    public ResponseEntity<Iterable<MessageResponse>> getIncomingMessagesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok().body(messageService.getIncomingMessagesByUser(userId));
    }

    /**
     * Returns messages sent by a user.
     *
     * @param userId ID of the sender
     * @return the user's outgoing messages
     */
    @GetMapping("/outgoing/{userId}")
    public ResponseEntity<Iterable<MessageResponse>> getOutgoingMessagesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok().body(messageService.getOutgoingMessagesByUser(userId));
    }

    /**
     * Sends a message from one existing user to another. Null or whitespace-only message content
     * is rejected by the service.
     *
     * @param request body containing {@code senderId}, {@code recipientId}, and
     *                {@code messageContent}
     * @return the created message response with HTTP 201
     */
    @PostMapping()
    public ResponseEntity<MessageResponse> sendMessage(@RequestBody SendMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(messageService.sendMessage(request));
    }
    // could add endpoints for editing or deleting a message but not necessary.
}
