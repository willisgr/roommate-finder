package com.roommatefinder.controllers;

import com.roommatefinder.dtos.FindMatchDto;
import com.roommatefinder.dtos.MatchResultDto;
import com.roommatefinder.dtos.ProfileDto;
import com.roommatefinder.mappers.ProfileMapper;
import com.roommatefinder.repositories.ProfileRepository;
import com.roommatefinder.services.ProfileService;
import com.roommatefinder.services.WeightedMatchingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;

/**
 * HTTP endpoints for managing profiles and calculating roommate matches.
 */
@RestController
@RequestMapping("/profile")
public class ProfileController {

    private final ProfileRepository profileRepository;
    private final ProfileMapper profileMapper;
    private final ProfileService profileService;
    private final WeightedMatchingService matcher;

    public ProfileController(
            ProfileRepository profileRepository,
            ProfileMapper profileMapper,
            ProfileService profileService,
            WeightedMatchingService weightedMatchingService) {

        this.profileRepository = profileRepository;
        this.profileMapper = profileMapper;
        this.profileService = profileService;
        this.matcher = weightedMatchingService;

    }

    /**
     * Returns the profile belonging to a user.
     *
     * @param id ID of the user
     * @return the requested profile
     */
    @GetMapping("/{id}")
    public ResponseEntity<ProfileDto> getProfileById(@PathVariable Long id) {
        return ResponseEntity.ok(profileService.getProfile(id));
    }

    /**
     * Returns all profiles.
     *
     * @return all profiles as DTOs
     */
    @GetMapping
    public Iterable<ProfileDto> getProfiles() {
        return profileRepository.findAll()
                .stream()
                .map(profileMapper::toDto)
                .toList();
    }

    /**
     * Creates a profile for an existing user. The DTO fields are {@code userId}, {@code firstName},
     * {@code lastName}, {@code userAge}, {@code gender}, {@code matchGender}, {@code city},
     * {@code isStudent}, {@code school}, {@code collegeMajor}, {@code sharedGroceries},
     * {@code isPetFriendly}, {@code delegatedChores}, {@code cleanlinessPreference},
     * {@code socialPreference}, and {@code guestPreference}.
     *
     * @param data profile DTO containing the owner ID, personal details, and roommate preferences
     * @return the created profile DTO with HTTP 201
     */
    @PostMapping
    public ResponseEntity<ProfileDto> createProfile(@RequestBody ProfileDto data) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(profileService.createProfile(data));
    }

    /**
     * Updates the existing profile identified by {@code userId}, using the personal details and
     * roommate preferences in the DTO. The DTO fields are {@code userId}, {@code firstName},
     * {@code lastName}, {@code userAge}, {@code gender}, {@code matchGender}, {@code city},
     * {@code isStudent}, {@code school}, {@code collegeMajor}, {@code sharedGroceries},
     * {@code isPetFriendly}, {@code delegatedChores}, {@code cleanlinessPreference},
     * {@code socialPreference}, and {@code guestPreference}.
     *
     * @param data profile DTO containing the owner ID and profile values
     * @return the updated profile DTO with HTTP 200
     */
    @PutMapping
    public ResponseEntity<ProfileDto> updateProfile(@RequestBody ProfileDto data) {
        return ResponseEntity.ok(profileService.updateProfile(data));
    }

    /**
     * Deletes a user's profile.
     *
     * @param id ID of the user who owns the profile
     * @return an empty HTTP 204 response
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProfile(@PathVariable Long id) {
        profileService.deleteProfile(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Calculates the match percentage between two profiles.
     *
     * @param request IDs of the target and candidate users
     * @return the match result, or HTTP 404 if either profile does not exist
     */
    @GetMapping("/get-match")
    public ResponseEntity<MatchResultDto> getSingleMatch(FindMatchDto request) {
        var target = profileRepository.findById(request.getTargetUserId()).orElse(null);
        var candidate = profileRepository.findById(request.getCandidateUserId()).orElse(null);
        if (target == null || candidate == null) return ResponseEntity.notFound().build();

        var result = new MatchResultDto(
                target.getId(),
                candidate.getId(),
                matcher.getUserMatch(target, candidate));
        return ResponseEntity.ok(result);
    }

    /**
     * Calculates match percentages between a user's profile and eligible candidates.
     *
     * @param id ID of the target user
     * @return match results, or HTTP 404 if the target profile does not exist
     */
    @GetMapping("/{id}/get-all-matches")
    public ResponseEntity<Iterable<MatchResultDto>> getAllMatches(@PathVariable Long id) {
        var target = profileRepository.findById(id).orElse(null);
        if (target == null) return ResponseEntity.notFound().build();

        var matches = matcher.getUserMatches(target);
        var result = new ArrayList<MatchResultDto>();
        matches.forEach((candidateId, percent) -> {
            result.add(new MatchResultDto(id, candidateId, percent));
        });
        return ResponseEntity.ok(result);
    }

}
