package com.roommatefinder.services;

import com.roommatefinder.dtos.MatcherWeights;
import com.roommatefinder.entities.Profile;
import com.roommatefinder.entities.User;
import com.roommatefinder.repositories.ProfileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Calculates roommate compatibility using weighted profile preferences.
 */
@Service
public class WeightedMatchingService implements ProfileMatchingService{

    private final ProfileRepository profileRepository;
    private final MatcherWeights weights;
    private final int[] scaleMaximums;

    /**
     * Creates the matcher using configured boolean and scale preference weights.
     *
     * @param profileRepository repository used to retrieve candidate profiles
     * @param boolWeights weights applied to boolean preferences
     * @param scaleWeights weights applied to scaled preferences
     * @param scaleMaximums maximum possible differences for scaled preferences
     */
    public WeightedMatchingService(
            ProfileRepository profileRepository,
            @Value("${matcher.weights.bool}") double[] boolWeights,
            @Value("${matcher.weights.scale}") double[] scaleWeights,
            @Value("${matcher.scaleMaximums}") int[] scaleMaximums) {

        this.profileRepository = profileRepository;
        this.weights = new MatcherWeights(boolWeights, scaleWeights);
        this.scaleMaximums = scaleMaximums;

    }

    /**
     * Finds profile matches using the weights configured for this service.
     *
     * @param userProfile profile for which to find candidates
     * @return a map from candidate profile ID to match percentage
     */
    public Map<Long, Integer> getUserMatches(Profile userProfile) {
        return getUserMatches(userProfile, weights);
    }

    /**
     * Finds profile matches using caller-supplied weights.
     *
     * @param userProfile profile for which to find candidates
     * @param customWeights weights to apply when scoring preferences
     * @return a map from candidate profile ID to match percentage
     */
    public Map<Long, Integer> getUserMatches(Profile userProfile, MatcherWeights customWeights) {
        var pool = getMatchingPool(userProfile);
        Map<Long, Integer> matches = new HashMap<>();
        pool.forEach(candidate ->
                matches.put(candidate.getId(), getMatchPercent(userProfile, candidate, customWeights)));
        return matches;
    }

    /**
     * Calculates a match using the configured weights and the persisted versions of both profiles.
     *
     * @param targetUser target profile whose ID is used to retrieve the stored profile
     * @param candidateUser candidate profile whose ID is used to retrieve the stored profile
     * @return compatibility percentage as an integer
     */
    public int getUserMatch(Profile targetUser, Profile candidateUser) {
        Profile targetProf = profileRepository.findById(targetUser.getId()).orElseThrow();
        Profile candProf = profileRepository.findById(candidateUser.getId()).orElseThrow();
        return getMatchPercent(targetProf, candProf, weights);
    }

    /**
     * Finds profiles in the target user's city that satisfy the users' gender preferences,
     * excluding the target profile itself.
     *
     * @param userProfile profile for which to find candidates
     * @return eligible candidate profiles
     */
    private List<Profile> getMatchingPool(Profile userProfile) {

        // narrow down pool to within user's city
        var pool = profileRepository.findProfilesByCity(userProfile.getCity());

        // remove profiles that don't match gender preference
        if (userProfile.getMatchGender() == true) {
            pool.removeIf(p ->
                    !p.getGender().equals(userProfile.getGender()));
        } else {
            pool.removeIf(p ->
                    p.getMatchGender() == true && !userProfile.getGender().equals(p.getGender()));
        }
        // remove target user from pool
        pool.removeIf(p -> p.getId().equals(userProfile.getId()));

        return pool;
    }

    /**
     * Computes a percentage from matching boolean preferences and weighted scale similarity.
     *
     * @param target profile seeking a match
     * @param match candidate profile being scored
     * @param weights weights for the boolean and scale preferences
     * @return compatibility percentage as an integer
     */
    private Integer getMatchPercent(Profile target, Profile match, MatcherWeights weights) {
        double scoreSum = 0;
        double weightSum = 0;
        double[] boolWeights = weights.getBoolWeights();
        double[] scaleWeights = weights.getScaleWeights();
        var tb = target.getBoolPreferences();
        var mb = match.getBoolPreferences();
        for (int i = 0; i < tb.length; i++) {
            if (tb[i] == mb[i]) {
                scoreSum += 1 * boolWeights[i];
            }
            weightSum += boolWeights[i];
        }
        var ts = target.getScalePreferences();
        var ms = match.getScalePreferences();
        for (int i = 0; i < ts.length; i++) {
            var diff = Math.abs(ts[i] - ms[i]);
            var part = Math.max(0 , 1 - (diff / scaleMaximums[i]));
            scoreSum += part * scaleWeights[i];
            weightSum += scaleWeights[i];
        }
        return (int) ((scoreSum / weightSum) * 100);
    }
}
