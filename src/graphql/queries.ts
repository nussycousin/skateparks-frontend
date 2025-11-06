import { gql } from "@apollo/client";

export const GET_PARKS = gql`
  query GetParks {
    skateparks {
      _id
      name
      address
      imageUrl
      rating
      location { lat lng }
      comments { _id rating }
    }
  }
`;

export const GET_PARK = gql`
  query GetPark($id: String!) {
    skatepark(id: $id) {
      _id
      name
      address
      imageUrl
      rating
      location { lat lng }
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
