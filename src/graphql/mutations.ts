import { gql } from "@apollo/client";

export const ADD_PARK = gql/* GraphQL */ `
  mutation Add(
    $name: String!
    $lat: Float!
    $lng: Float!
    $address: String
    $imageUrl: String
  ) {
    addSkatepark(
      name: $name
      lat: $lat
      lng: $lng
      address: $address
      imageUrl: $imageUrl
    ) {
      _id
      name
      address
      imageUrl
      location { lat lng }
    }
  }
`;

export const UPDATE_PARK = gql/* GraphQL */ `
  mutation Update(
    $id: ID!
    $name: String
    $address: String
    $imageUrl: String
  ) {
    updateSkatepark(
      id: $id
      name: $name
      address: $address
      imageUrl: $imageUrl
    ) {
      _id
      name
      address
      imageUrl
    }
  }
`;

export const DELETE_PARK = gql/* GraphQL */ `
  mutation Del($id: ID!) {
    deleteSkatepark(id: $id)
  }
`;

export const CREATE_USER = gql`
  mutation CreateUser($username: String!) {
    createUser(username: $username) { _id username }
  }
`;

export const ADD_COMMENT = gql`
  mutation AddComment($parkId: ID!, $userId: ID!, $text: String!, $rating: Float!) {
    addComment(parkId: $parkId, userId: $userId, text: $text, rating: $rating) {
      _id
      rating
      comments {
        _id
        text
        rating
        createdAt
        user { _id username }
      }
    }
  }
`;



export const DELETE_COMMENT = gql`
  mutation DeleteComment($parkId: ID!, $commentId: ID!) {
    deleteComment(parkId: $parkId, commentId: $commentId) {
      _id
      comments { _id }
    }
  }
`;