# Roommate Finder App

## Team Members

- Grant Willis - Role: Product Owner
- Joel Agyeman - Role: DevOps Developer
- Jack Braun - Role: Scrum Master
- Nolan Earl - Role: Developer

## Project Overview

The project involves the planning and development of a roommate finder application that will assist people with finding potential roommates based on profile matches and search criteria. By using the scrum method, our team will plan out and work on different aspects of the application one at a time with sprints.

## Goals and Objectives

The major goal of our project is to create an easy to use application that gives people a simple way to find potential roommates, whether it be for school or just in general. People should be able to create their own profile, search and filter roommates they are searching for. We want a simple and user friendly UI/UX that also gives users a way to connect with potential matches.
Personally our objectives for this app are to use all of the elements of app building we are learning in class in this app. Using Java & Spring Boot for backend development. Use Maven for our dependencies, and MySQL to store data. Collaborating on this project through GitHub and a scrum development method will also provide us with experience that will be carried with us throughout our career.


## Functional Requirements
User Creation, Searching for Roommates, Viewing Profiles, Adding Friends, Messaging Users
### Example Requirements
1. User Creation
<br>   Scenario 1: Successful registration
  -Given a user is new to the website
  -When they enter a name, email, personal profile information, and a password
  -Then an account is created that they can log in to
<br>   Scenario 2: Unsuccessful registration
  -Given a user enters an email already in use, or does not fill out all required information
  -When they submit the registration
  -Then they receive an error that describes the issues with their account creation

2. Searching for roommates
<br>   Scenario: Basic search/filter
  -Given a logged in user has a profile
  -When they search or filter by city or other specifications
  -Then they will be shown users profile previews who match the criteria

3. Viewing Profiles
<br>   Scenario: Potential Match
  -Given a user sees a profile that might match their needs
  -When they click to view their profile
  -Then all of the more in depth information in their profile will be displayed

4. Messaging Users
<br>   Scenario 1: Send Message
  -Given two users are connected
  -When one user writes and sends a message
  -Then the message is stored and displayed in the conversation.
<br>   Scenario 2: View Conversation
  -Given a user has an existing conversation
  -When they open the conversation
  -Then the application displays the previous messages between the users.

## Storyboard

![story board mockup](./images/Wireframes.png)

## Class Diagrams

![diagram image](./images/ClassDiagram.png)

### Class Descriptions

- User: Stores and handles login information and basic attributes for a user.
- Profile: Maps to user class 1 to 1. Stores user matching attributes and preferences.
- Matcher: Calculates the match percent of users based on their profile attributes.
- Message: Manages messages being sent between users when a match is found.

## Architecture

![diagram image](./images/ArchitectureDiagram.png)
