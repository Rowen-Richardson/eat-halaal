
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {

  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "blocks": {
                  Row: {
                    "blocked_id": string,"blocker_id": string,"created_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "blocked_id": string,"blocker_id": string,"created_at"?: string
                  }
                  Update: {
                    "blocked_id"?: string,"blocker_id"?: string,"created_at"?: string
                  }
                  Relationships: [

                  ]
                },"certificates": {
                  Row: {
                    "certifier": string,"created_at": string,"date_checked": string,"document_path": string,"expiry_date": string,"id": string,"spot_id": string,"status": string,"updated_at": string,"uploader_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "certifier": string,"created_at"?: string,"date_checked"?: string,"document_path": string,"expiry_date": string,"id"?: string,"spot_id": string,"status"?: string,"updated_at"?: string,"uploader_id": string
                  }
                  Update: {
                    "certifier"?: string,"created_at"?: string,"date_checked"?: string,"document_path"?: string,"expiry_date"?: string,"id"?: string,"spot_id"?: string,"status"?: string,"updated_at"?: string,"uploader_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "certificates_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "certificates_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"claims": {
                  Row: {
                    "business_email": string | null,"claimant_id": string,"contact_name": string | null,"created_at": string,"id": string,"note": string | null,"ownership_document_path": string | null,"phone": string | null,"position": string | null,"rejection_reason": string | null,"spot_id": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_email"?: string | null,"claimant_id": string,"contact_name"?: string | null,"created_at"?: string,"id"?: string,"note"?: string | null,"ownership_document_path"?: string | null,"phone"?: string | null,"position"?: string | null,"rejection_reason"?: string | null,"spot_id": string,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "business_email"?: string | null,"claimant_id"?: string,"contact_name"?: string | null,"created_at"?: string,"id"?: string,"note"?: string | null,"ownership_document_path"?: string | null,"phone"?: string | null,"position"?: string | null,"rejection_reason"?: string | null,"spot_id"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "claims_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "claims_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"follows": {
                  Row: {
                    "created_at": string,"followee_id": string,"follower_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"followee_id": string,"follower_id": string
                  }
                  Update: {
                    "created_at"?: string,"followee_id"?: string,"follower_id"?: string
                  }
                  Relationships: [

                  ]
                },"likes": {
                  Row: {
                    "created_at": string,"target_id": string,"target_type": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"target_id": string,"target_type": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"target_id"?: string,"target_type"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"menu_items": {
                  Row: {
                    "allergens": (string)[],"category": string | null,"created_at": string,"description": string | null,"id": string,"image_url": string | null,"is_available": boolean,"name": string,"price": number | null,"spice_level": string | null,"spot_id": string,"updated_at": string,"view_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "allergens"?: (string)[],"category"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: string,"image_url"?: string | null,"is_available"?: boolean,"name": string,"price"?: number | null,"spice_level"?: string | null,"spot_id": string,"updated_at"?: string,"view_count"?: number
                  }
                  Update: {
                    "allergens"?: (string)[],"category"?: string | null,"created_at"?: string,"description"?: string | null,"id"?: string,"image_url"?: string | null,"is_available"?: boolean,"name"?: string,"price"?: number | null,"spice_level"?: string | null,"spot_id"?: string,"updated_at"?: string,"view_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_items_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "menu_items_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "created_at": string,"data": NonNullable<Json>,"id": string,"is_read": boolean,"message": string,"title": string,"type": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"is_read"?: boolean,"message": string,"title": string,"type": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"data"?: NonNullable<Json>,"id"?: string,"is_read"?: boolean,"message"?: string,"title"?: string,"type"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"photos": {
                  Row: {
                    "caption": string | null,"created_at": string,"id": string,"is_hidden": boolean,"post_id": string | null,"review_id": string | null,"spot_id": string | null,"storage_path": string,"uploader_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "caption"?: string | null,"created_at"?: string,"id"?: string,"is_hidden"?: boolean,"post_id"?: string | null,"review_id"?: string | null,"spot_id"?: string | null,"storage_path": string,"uploader_id": string
                  }
                  Update: {
                    "caption"?: string | null,"created_at"?: string,"id"?: string,"is_hidden"?: boolean,"post_id"?: string | null,"review_id"?: string | null,"spot_id"?: string | null,"storage_path"?: string,"uploader_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "photos_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "photos_review_id_fkey"
      columns: ["review_id"]
isOneToOne: false
      referencedRelation: "reviews"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "photos_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "photos_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"point_awards": {
                  Row: {
                    "created_at": string,"points": number,"reason": string,"spot_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"points": number,"reason": string,"spot_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"points"?: number,"reason"?: string,"spot_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "point_awards_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "point_awards_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"image_path": string | null,"is_hidden": boolean,"post_type": string | null,"spot_id": string | null,"title": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"created_at"?: string,"id"?: string,"image_path"?: string | null,"is_hidden"?: boolean,"post_type"?: string | null,"spot_id"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"image_path"?: string | null,"is_hidden"?: boolean,"post_type"?: string | null,"spot_id"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "posts_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"profile_private": {
                  Row: {
                    "cell_number": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cell_number"?: string | null,"user_id": string
                  }
                  Update: {
                    "cell_number"?: string | null,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"created_at": string,"display_name": string | null,"id": string,"location": string | null,"onboarding_complete": boolean,"points": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"display_name"?: string | null,"id": string,"location"?: string | null,"onboarding_complete"?: boolean,"points"?: number,"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"display_name"?: string | null,"id"?: string,"location"?: string | null,"onboarding_complete"?: boolean,"points"?: number,"updated_at"?: string
                  }
                  Relationships: [

                  ]
                },"promotions": {
                  Row: {
                    "budget": number | null,"click_count": number,"content_url": string | null,"created_at": string,"description": string | null,"end_date": string,"id": string,"image_url": string | null,"spot_id": string,"start_date": string,"status": string,"target_region": string | null,"title": string,"updated_at": string,"view_count": number
                  }
                  ComputedFields: never
                  Insert: {
                    "budget"?: number | null,"click_count"?: number,"content_url"?: string | null,"created_at"?: string,"description"?: string | null,"end_date": string,"id"?: string,"image_url"?: string | null,"spot_id": string,"start_date": string,"status"?: string,"target_region"?: string | null,"title": string,"updated_at"?: string,"view_count"?: number
                  }
                  Update: {
                    "budget"?: number | null,"click_count"?: number,"content_url"?: string | null,"created_at"?: string,"description"?: string | null,"end_date"?: string,"id"?: string,"image_url"?: string | null,"spot_id"?: string,"start_date"?: string,"status"?: string,"target_region"?: string | null,"title"?: string,"updated_at"?: string,"view_count"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "promotions_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "promotions_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"reports": {
                  Row: {
                    "created_at": string,"id": string,"reason": string,"reporter_id": string,"status": string,"target_id": string,"target_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"reason": string,"reporter_id": string,"status"?: string,"target_id": string,"target_type": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"reason"?: string,"reporter_id"?: string,"status"?: string,"target_id"?: string,"target_type"?: string
                  }
                  Relationships: [

                  ]
                },"reviews": {
                  Row: {
                    "body": string | null,"created_at": string,"id": string,"is_hidden": boolean,"rating": number,"spot_id": string,"tiktok_url": string | null,"title": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"created_at"?: string,"id"?: string,"is_hidden"?: boolean,"rating": number,"spot_id": string,"tiktok_url"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "body"?: string | null,"created_at"?: string,"id"?: string,"is_hidden"?: boolean,"rating"?: number,"spot_id"?: string,"tiktok_url"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"roulette_history": {
                  Row: {
                    "created_at": string,"id": string,"spot_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"spot_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"spot_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "roulette_history_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "roulette_history_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"saved_searches": {
                  Row: {
                    "created_at": string,"id": string,"is_alert_enabled": boolean,"name": string,"search_criteria": NonNullable<Json>,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_alert_enabled"?: boolean,"name": string,"search_criteria": NonNullable<Json>,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_alert_enabled"?: boolean,"name"?: string,"search_criteria"?: NonNullable<Json>,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"spot_analytics": {
                  Row: {
                    "contact_clicks": number,"date": string,"direction_clicks": number,"id": string,"menu_views": number,"phone_clicks": number,"profile_visits": number,"spot_id": string,"views": number,"website_clicks": number
                  }
                  ComputedFields: never
                  Insert: {
                    "contact_clicks"?: number,"date": string,"direction_clicks"?: number,"id"?: string,"menu_views"?: number,"phone_clicks"?: number,"profile_visits"?: number,"spot_id": string,"views"?: number,"website_clicks"?: number
                  }
                  Update: {
                    "contact_clicks"?: number,"date"?: string,"direction_clicks"?: number,"id"?: string,"menu_views"?: number,"phone_clicks"?: number,"profile_visits"?: number,"spot_id"?: string,"views"?: number,"website_clicks"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "spot_analytics_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "spot_analytics_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"spots": {
                  Row: {
                    "address": string | null,"city": string | null,"claimed_by": string | null,"created_at": string,"cuisine_type": string | null,"delivery_services": NonNullable<Json>,"description": string | null,"email": string | null,"facebook": string | null,"google_place_id": string | null,"id": string,"image_url": string | null,"instagram": string | null,"is_active": boolean,"latitude": number | null,"listing_status": string,"longitude": number | null,"name": string,"opening_hours": NonNullable<Json>,"phone": string | null,"postal_code": string | null,"price_range": string | null,"province": string | null,"restaurant_type": string | null,"suggested_by": string | null,"tiktok": string | null,"updated_at": string,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"city"?: string | null,"claimed_by"?: string | null,"created_at"?: string,"cuisine_type"?: string | null,"delivery_services"?: NonNullable<Json>,"description"?: string | null,"email"?: string | null,"facebook"?: string | null,"google_place_id"?: string | null,"id"?: string,"image_url"?: string | null,"instagram"?: string | null,"is_active"?: boolean,"latitude"?: number | null,"listing_status"?: string,"longitude"?: number | null,"name": string,"opening_hours"?: NonNullable<Json>,"phone"?: string | null,"postal_code"?: string | null,"price_range"?: string | null,"province"?: string | null,"restaurant_type"?: string | null,"suggested_by"?: string | null,"tiktok"?: string | null,"updated_at"?: string,"website"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"city"?: string | null,"claimed_by"?: string | null,"created_at"?: string,"cuisine_type"?: string | null,"delivery_services"?: NonNullable<Json>,"description"?: string | null,"email"?: string | null,"facebook"?: string | null,"google_place_id"?: string | null,"id"?: string,"image_url"?: string | null,"instagram"?: string | null,"is_active"?: boolean,"latitude"?: number | null,"listing_status"?: string,"longitude"?: number | null,"name"?: string,"opening_hours"?: NonNullable<Json>,"phone"?: string | null,"postal_code"?: string | null,"price_range"?: string | null,"province"?: string | null,"restaurant_type"?: string | null,"suggested_by"?: string | null,"tiktok"?: string | null,"updated_at"?: string,"website"?: string | null
                  }
                  Relationships: [

                  ]
                },"staff": {
                  Row: {
                    "bio": string | null,"created_at": string,"id": string,"name": string,"photo_url": string | null,"role": string,"spot_id": string,"tip_enabled": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string | null,"created_at"?: string,"id"?: string,"name": string,"photo_url"?: string | null,"role": string,"spot_id": string,"tip_enabled"?: boolean
                  }
                  Update: {
                    "bio"?: string | null,"created_at"?: string,"id"?: string,"name"?: string,"photo_url"?: string | null,"role"?: string,"spot_id"?: string,"tip_enabled"?: boolean
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "staff_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"user_roles": {
                  Row: {
                    "role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "role": string,"user_id": string
                  }
                  Update: {
                    "role"?: string,"user_id"?: string
                  }
                  Relationships: [

                  ]
                },"visits": {
                  Row: {
                    "created_at": string,"id": string,"note": string | null,"spot_id": string,"user_id": string,"visited_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"note"?: string | null,"spot_id": string,"user_id": string,"visited_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"note"?: string | null,"spot_id"?: string,"user_id"?: string,"visited_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "visits_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "visits_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                },"want_to_go": {
                  Row: {
                    "created_at": string,"spot_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"spot_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"spot_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "want_to_go_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "want_to_go_spot_id_fkey"
      columns: ["spot_id"]
isOneToOne: false
      referencedRelation: "spots_with_verification"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "spots_with_verification": {
                  Row: {
                    "address": string | null,"average_rating": number,"city": string | null,"claimed_by": string | null,"created_at": string,"cuisine_type": string | null,"delivery_services": NonNullable<Json>,"description": string | null,"email": string | null,"facebook": string | null,"google_place_id": string | null,"id": string,"image_url": string | null,"instagram": string | null,"is_active": boolean,"is_verified": boolean | null,"latitude": number | null,"listing_status": string,"longitude": number | null,"name": string,"opening_hours": NonNullable<Json>,"phone": string | null,"postal_code": string | null,"price_range": string | null,"province": string | null,"restaurant_type": string | null,"suggested_by": string | null,"tiktok": string | null,"total_reviews": number | null,"updated_at": string,"website": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "address"?: string | null,"average_rating"?: never,"city"?: string | null,"claimed_by"?: string | null,"created_at"?: string | null,"cuisine_type"?: string | null,"delivery_services"?: Json | null,"description"?: string | null,"email"?: string | null,"facebook"?: string | null,"google_place_id"?: string | null,"id"?: string | null,"image_url"?: string | null,"instagram"?: string | null,"is_active"?: boolean | null,"is_verified"?: never,"latitude"?: number | null,"listing_status"?: string | null,"longitude"?: number | null,"name"?: string | null,"opening_hours"?: Json | null,"phone"?: string | null,"postal_code"?: string | null,"price_range"?: string | null,"province"?: string | null,"restaurant_type"?: string | null,"suggested_by"?: string | null,"tiktok"?: string | null,"total_reviews"?: never,"updated_at"?: string | null,"website"?: string | null
                         }
                        Update: {
                           "address"?: string | null,"average_rating"?: never,"city"?: string | null,"claimed_by"?: string | null,"created_at"?: string | null,"cuisine_type"?: string | null,"delivery_services"?: Json | null,"description"?: string | null,"email"?: string | null,"facebook"?: string | null,"google_place_id"?: string | null,"id"?: string | null,"image_url"?: string | null,"instagram"?: string | null,"is_active"?: boolean | null,"is_verified"?: never,"latitude"?: number | null,"listing_status"?: string | null,"longitude"?: number | null,"name"?: string | null,"opening_hours"?: Json | null,"phone"?: string | null,"postal_code"?: string | null,"price_range"?: string | null,"province"?: string | null,"restaurant_type"?: string | null,"suggested_by"?: string | null,"tiktok"?: string | null,"total_reviews"?: never,"updated_at"?: string | null,"website"?: string | null
                         }
                        Relationships: [

                  ]
                }
          }
          Functions: {
            "approve_certificate":
{ Args: { "p_certificate_id": string }; Returns: undefined
                           },
"approve_claim":
{ Args: { "p_claim_id": string }; Returns: undefined
                           },
"assign_user_role":
{ Args: { "p_role": string,"p_user_id": string }; Returns: undefined
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_owner":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_spot_owner":
{ Args: { "p_spot_id": string }; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"reject_certificate":
{ Args: { "p_certificate_id": string }; Returns: undefined
                           },
"reject_claim":
{ Args: { "p_claim_id": string }; Returns: undefined
                           },
"set_spot_listing_status":
{ Args: { "p_spot_id": string,"p_status": string }; Returns: undefined
                           },
"spot_has_claim_or_certificate":
{ Args: { "p_spot_id": string }; Returns: boolean
                           },
"spot_is_verified":
{ Args: { "p_spot_id": string }; Returns: boolean
                           },
"track_menu_item_view":
{ Args: { "p_item_id": string }; Returns: undefined
                           },
"track_promotion":
{ Args: { "p_click"?: boolean,"p_promotion_id": string }; Returns: undefined
                           },
"track_spot_view":
{ Args: { "p_activity"?: string,"p_spot_id": string }; Returns: undefined
                           },
"users_block_each_other":
{ Args: { "p_other_user": string }; Returns: boolean
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {

          }
        },"public": {
          Enums: {

          }
        }
} as const
