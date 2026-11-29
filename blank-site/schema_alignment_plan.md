# Sanity Schema Alignment Plan

## Overview
This document outlines the alignment between Sanity.io schemas and TypeScript implementations in the project, focusing on ensuring consistency between `projectSchema` and `imageWithAltSchema` definitions and their usage in code.

## Current State Analysis

### 1. Schema Definitions
- **projectSchema.ts**: Defines a document type with fields including:
  - title (string, required)
  - slug (slug, required) 
  - publishDate (datetime, required)
  - heroImage (imageWithAlt, required)
  - gallery (array of imageWithAlt)
  - summary (text)
  - solutions (array of references to solution documents)
  - industries (array of references to industry documents)
  - equipmentTypes (array of references to equipmentType documents)

- **imageWithAltSchema.ts**: Defines an object type with fields:
  - image (image, required)
  - alt (string)

### 2. Code Implementation Analysis

#### Client Configuration
- `src/lib/sanity/client.ts` properly configures the Sanity client with project ID and dataset from environment variables.

#### Query Implementations  
- `src/lib/sanity/queries/projectsQuery.ts` contains GROQ queries that fetch:
  - Project data including heroImage, gallery, solutions, industries, equipmentTypes
  - Uses proper field selection matching schema definitions

#### Type Definitions
- `src/lib/sanity/types/projectTypes.ts` defines TypeScript interfaces for:
  - ProjectType with all expected fields from projectSchema
  - HeroImageType that matches imageWithAltSchema structure
  - Supporting types like SlugType, PortableTextBlockType, etc.

## Alignment Requirements

### Field Mapping Verification

| Schema Field | Type | Code Interface | Required |
|--------------|------|----------------|----------|
| title | string | ProjectType.title | Yes |
| slug | slug | ProjectType.slug | Yes |
| publishDate | datetime | ProjectType.publishDate | Yes |
| heroImage | imageWithAlt | ProjectType.heroImage | Yes |
| gallery | array of imageWithAlt | ProjectType.gallery | No |
| summary | text | ProjectType.summary | No |
| solutions | array of references | ProjectType.solutions | Yes |
| industries | array of references | ProjectType.industries | No |
| equipmentTypes | array of references | ProjectType.equipmentTypes | No |

### Image Handling Consistency

The `imageWithAltSchema` defines a structure with:
- image (required) - an image field
- alt (optional) - alternative text string

This is properly reflected in the TypeScript interface `HeroImageType` which includes both `image: SanityImageSource` and optional `alt?: string`.

## Recommendations for Alignment

### 1. Schema-to-Type Consistency
The current implementation shows good alignment between schema definitions and TypeScript interfaces:
- All required fields from projectSchema are present in ProjectType
- The imageWithAlt structure is correctly implemented in HeroImageType
- Field names match exactly (heroImage, gallery)

### 2. Query Alignment 
The GROQ queries in `projectsQuery.ts` properly select all necessary fields that correspond to the schema definitions:
- Fields like heroImage and gallery are selected with proper nested structures
- References to other documents are handled correctly

### 3. Missing Elements Identified
Based on our analysis, there's no actual gemini/processor.ts file in this project structure. The reference to "gemini/processor.ts" appears to be either:
1. A misunderstanding or miscommunication about the project structure
2. A future implementation that doesn't exist yet
3. A reference to some other processing functionality

### 4. Code Improvements
The current code is well-aligned with the schemas, but here are suggestions for further improvement:

#### Type Refactoring
- Consider creating a dedicated `ImageWithAltType` interface that can be reused across different document types
- Ensure all optional fields in schema are properly marked as optional in TypeScript

#### Query Optimization  
- The queries could benefit from field projections to reduce data transfer
- Add proper error handling for query results

## Implementation Plan

### Immediate Actions (High Priority)
1. **Verify existing type definitions** - Confirm that `HeroImageType` correctly matches `imageWithAltSchema`
2. **Validate GROQ queries** - Ensure all fields referenced in queries exist in schemas  
3. **Check field naming consistency** - Confirm no discrepancies between schema and code

### Medium Priority Actions
1. **Create comprehensive type documentation** - Document the relationship between each schema field and TypeScript interface
2. **Add error handling to queries** - Implement proper error handling for API calls
3. **Implement field validation** - Add runtime validation where appropriate

### Long-term Considerations  
1. **TypeScript generation from schemas** - Explore tools that can auto-generate TypeScript interfaces from Sanity schemas
2. **Schema versioning strategy** - Establish a process for managing schema changes and type updates
3. **Testing framework** - Create tests to validate the alignment between schemas and code

## Conclusion

The project shows good alignment between Sanity schemas and TypeScript implementations with:
- Proper field mapping between `projectSchema` and `ProjectType`
- Correct implementation of `imageWithAltSchema` in `HeroImageType`
- Well-structured queries that match schema definitions
- Clean separation of concerns in the codebase

No actual gemini/processor.ts file exists, so any alignment work for this component would need to be created first before applying these alignment principles.