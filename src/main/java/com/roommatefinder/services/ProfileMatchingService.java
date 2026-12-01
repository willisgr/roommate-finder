package com.roommatefinder.services;

import com.roommatefinder.entities.Profile;

import java.util.Map;

/**
 * Defines operations for finding and calculating compatibility between roommate profiles.
 */
public interface ProfileMatchingService {
    /**
     * Finds matches for a profile and returns their compatibility percentages.
     *
     * @param user profile for which to find candidates
     * @return a map from candidate profile ID to match percentage
     */
    Map<Long, Integer> getUserMatches(Profile user);

    /**
     * Calculates the compatibility percentage between two profiles.
     *
     * @param targetUser profile seeking a match
     * @param candidateUser profile being evaluated
     * @return compatibility percentage as an integer
     */
    int getUserMatch(Profile targetUser, Profile candidateUser);
}
