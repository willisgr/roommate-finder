package com.roommatefinder.services;

import com.roommatefinder.dtos.MessageResponse;
import com.roommatefinder.dtos.SendMessageRequest;
import com.roommatefinder.entities.Message;
import com.roommatefinder.entities.User;
import com.roommatefinder.exceptions.EmptyMessageException;
import com.roommatefinder.exceptions.MessageNotFoundException;
import com.roommatefinder.exceptions.UserNotFoundException;
import com.roommatefinder.mappers.MessageMapper;
import com.roommatefinder.repositories.MessageRepository;
import com.roommatefinder.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MessageServiceTest {
    @Mock
    private MessageRepository messageRepository;

    @Mock
    private UserService userService;

    @Mock
    private MessageMapper messageMapper;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private MessageService messageService;

    @Test
    void getMessageByIdReturnsMappedMessage() {
        Message message = new Message();
        MessageResponse expected = response(1L);
        when(messageRepository.findById(1L)).thenReturn(Optional.of(message));
        when(messageMapper.toDto(message)).thenReturn(expected);

        MessageResponse actual = messageService.getMessageById(1L);

        assertSame(expected, actual);
        verify(messageMapper).toDto(message);
    }

    @Test
    void getMessageByIdThrowsWhenMessageDoesNotExist() {
        when(messageRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(MessageNotFoundException.class,
                () -> messageService.getMessageById(1L));

        verifyNoInteractions(messageMapper);
    }

    @Test
    void sendMessageAssociatesAndSavesMessageForExistingUsers() {
        SendMessageRequest request =
                new SendMessageRequest(10L, 20L, "Hello");
        User sender = new User();
        User recipient = new User();
        Message message = new Message();
        MessageResponse expected = response(1L);

        when(userService.findUser(10L)).thenReturn(sender);
        when(userService.findUser(20L)).thenReturn(recipient);
        when(messageMapper.toEntity(request)).thenReturn(message);
        when(messageMapper.toDto(message)).thenReturn(expected);

        MessageResponse actual = messageService.sendMessage(request);

        assertSame(expected, actual);
        assertEquals(List.of(message), sender.getOutgoingMessages());
        assertEquals(List.of(message), recipient.getIncomingMessages());
        assertSame(sender, message.getSender());
        assertSame(recipient, message.getRecipient());
        verify(userRepository).save(sender);
        verify(userRepository).save(recipient);
    }

    @Test
    void sendMessageThrowsWhenContentIsNull() {
        SendMessageRequest request =
                new SendMessageRequest(10L, 20L, null);

        assertThrows(EmptyMessageException.class,
                () -> messageService.sendMessage(request));

        verifyNoInteractions(userService, messageMapper, userRepository);
    }

    @Test
    void sendMessageThrowsWhenContentIsBlank() {
        SendMessageRequest request =
                new SendMessageRequest(10L, 20L, "   ");

        assertThrows(EmptyMessageException.class,
                () -> messageService.sendMessage(request));

        verifyNoInteractions(userService, messageMapper, userRepository);
    }

    @Test
    void sendMessageThrowsWhenSenderDoesNotExist() {
        SendMessageRequest request =
                new SendMessageRequest(10L, 20L, "Hello");
        when(userService.findUser(10L))
                .thenThrow(new UserNotFoundException(10L));

        assertThrows(UserNotFoundException.class,
                () -> messageService.sendMessage(request));

        verifyNoInteractions(messageMapper, userRepository);
    }

    @Test
    void sendMessageThrowsWhenRecipientDoesNotExist() {
        SendMessageRequest request =
                new SendMessageRequest(10L, 20L, "Hello");
        when(userService.findUser(10L)).thenReturn(new User());
        when(userService.findUser(20L))
                .thenThrow(new UserNotFoundException(20L));

        assertThrows(UserNotFoundException.class,
                () -> messageService.sendMessage(request));

        verifyNoInteractions(messageMapper, userRepository);
    }

    @Test
    void getIncomingMessagesByUserReturnsMappedMessages() {
        User user = new User();
        Message message = new Message();
        user.setIncomingMessages(List.of(message));
        List<MessageResponse> expected = List.of(response(1L));

        when(userService.findUser(20L)).thenReturn(user);
        when(messageMapper.toDtoList(user.getIncomingMessages()))
                .thenReturn(expected);

        List<MessageResponse> actual =
                messageService.getIncomingMessagesByUser(20L);

        assertEquals(expected, actual);
        verify(messageMapper).toDtoList(user.getIncomingMessages());
    }

    @Test
    void getIncomingMessagesByUserThrowsWhenUserDoesNotExist() {
        when(userService.findUser(20L))
                .thenThrow(new UserNotFoundException(20L));

        assertThrows(UserNotFoundException.class,
                () -> messageService.getIncomingMessagesByUser(20L));

        verifyNoInteractions(messageMapper);
    }

    @Test
    void getOutgoingMessagesByUserReturnsMappedMessages() {
        User user = new User();
        Message message = new Message();
        user.setOutgoingMessages(List.of(message));
        List<MessageResponse> expected = List.of(response(1L));

        when(userService.findUser(10L)).thenReturn(user);
        when(messageMapper.toDtoList(user.getOutgoingMessages()))
                .thenReturn(expected);

        List<MessageResponse> actual =
                messageService.getOutgoingMessagesByUser(10L);

        assertEquals(expected, actual);
        verify(messageMapper).toDtoList(user.getOutgoingMessages());
    }

    @Test
    void getOutgoingMessagesByUserThrowsWhenUserDoesNotExist() {
        when(userService.findUser(10L))
                .thenThrow(new UserNotFoundException(10L));

        assertThrows(UserNotFoundException.class,
                () -> messageService.getOutgoingMessagesByUser(10L));

        verifyNoInteractions(messageMapper);
    }

    private static MessageResponse response(Long id) {
        return new MessageResponse(
                id,
                10L,
                20L,
                "Hello",
                Instant.parse("2026-12-01T20:00:00Z"));
    }
}
