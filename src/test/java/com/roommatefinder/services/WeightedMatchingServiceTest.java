package com.roommatefinder.services;

import com.roommatefinder.dtos.MatcherWeights;
import com.roommatefinder.entities.Profile;
import com.roommatefinder.repositories.ProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WeightedMatchingServiceTest {
    @Mock
    private ProfileRepository profileRepository;

    private WeightedMatchingService service;

    @BeforeEach
    void setUp() {
        service = new WeightedMatchingService(
                profileRepository,
                new double[]{1, 1, 1},
                new double[]{1, 1, 1},
                new int[]{4, 4, 2});
    }

    @Test
    void getUserMatchesFiltersIncompatibleAndTargetProfilesAndScoresCandidates() {
        Profile target = profile(1L, "F", true, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile exactMatch = profile(2L, "F", false, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile partialMatch = profile(3L, "F", false, true, false, false, (byte) 5, (byte) 3, (byte) 2);
        Profile incompatibleGender = profile(4L, "M", false, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        when(profileRepository.findProfilesByCity("Boston"))
                .thenReturn(new ArrayList<>(List.of(target, exactMatch, partialMatch, incompatibleGender)));

        Map<Long, Integer> matches = service.getUserMatches(target);

        assertEquals(Map.of(2L, 100, 3L, 66), matches);
        verify(profileRepository).findProfilesByCity("Boston");
    }

    @Test
    void getUserMatchesAllowsEitherGenderUnlessCandidateExclusivelyRequestsAnotherGender() {
        Profile target = profile(1L, "F", false, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile sameGenderExclusiveCandidate = profile(2L, "F", true, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile otherGenderFlexibleCandidate = profile(3L, "M", false, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile otherGenderExclusiveCandidate = profile(4L, "M", true, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        when(profileRepository.findProfilesByCity("Boston"))
                .thenReturn(new ArrayList<>(List.of(
                        sameGenderExclusiveCandidate,
                        otherGenderFlexibleCandidate,
                        otherGenderExclusiveCandidate)));

        Map<Long, Integer> matches = service.getUserMatches(target);

        assertEquals(Map.of(2L, 100, 3L, 100), matches);
    }

    @Test
    void getUserMatchesUsesCallerSuppliedWeights() {
        Profile target = profile(1L, "F", true, true, true, true, (byte) 1, (byte) 1, (byte) 1);
        Profile candidate = profile(2L, "F", false, false, true, true, (byte) 1, (byte) 1, (byte) 1);
        MatcherWeights customWeights = new MatcherWeights(
                new double[]{3, 1, 1},
                new double[]{1, 1, 1});
        when(profileRepository.findProfilesByCity("Boston"))
                .thenReturn(new ArrayList<>(List.of(candidate)));

        Map<Long, Integer> matches = service.getUserMatches(target, customWeights);

        assertEquals(Map.of(2L, 62), matches);
    }

    @Test
    void getUserMatchLoadsPersistedProfilesAndCalculatesTheirCompatibility() {
        Profile target = profile(1L, "F", true, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile candidate = profile(2L, "F", false, true, true, false, (byte) 1, (byte) 3, (byte) 2);
        Profile targetReference = new Profile();
        targetReference.setId(1L);
        Profile candidateReference = new Profile();
        candidateReference.setId(2L);
        when(profileRepository.findById(1L)).thenReturn(Optional.of(target));
        when(profileRepository.findById(2L)).thenReturn(Optional.of(candidate));

        int matchPercent = service.getUserMatch(targetReference, candidateReference);

        assertEquals(100, matchPercent);
        verify(profileRepository).findById(1L);
        verify(profileRepository).findById(2L);
    }

    private static Profile profile(
            Long id,
            String gender,
            boolean matchGender,
            boolean sharedGroceries,
            boolean petFriendly,
            boolean delegatedChores,
            byte cleanliness,
            byte social,
            byte guests) {
        return Profile.builder()
                .id(id)
                .city("Boston")
                .gender(gender)
                .matchGender(matchGender)
                .sharedGroceries(sharedGroceries)
                .isPetFriendly(petFriendly)
                .delegatedChores(delegatedChores)
                .cleanlinessPreference(cleanliness)
                .socialPreference(social)
                .guestPreference(guests)
                .build();
    }
}
