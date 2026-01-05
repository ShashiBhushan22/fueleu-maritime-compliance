# Reflection on AI-Assisted Development

## Project: FuelEU Maritime Compliance Platform

**Author:** Shashi Bhushan Jha  
**Date:** January 5, 2026  
**AI Tools Used:** GitHub Copilot, Claude Code

---

## What I Learned Using AI Agents

### 1. Architecture Guidance

Working with AI agents taught me the importance of **clear architecture upfront**. When I provided specific instructions about hexagonal architecture, the AI generated code that naturally followed these patterns. This reinforced that:

- AI works best with well-defined constraints
- Architecture decisions should come from humans
- AI excels at implementing patterns once they're specified

The agents helped me understand how to structure a truly modular application where the core domain knows nothing about databases or HTTP - something I'd read about but struggled to implement cleanly before.

### 2. Business Logic Complexity

The FuelEU compliance formulas (CB calculation, pooling rules) required careful human oversight. I learned that:

- **AI can generate the structure** (classes, methods, interfaces)
- **Humans must verify the logic** (formulas, edge cases, validation)
- **Complex algorithms need iteration** (the pooling algorithm took 3 attempts)

Initially, the greedy allocation algorithm didn't properly handle the rule "deficit ships cannot exit worse." I had to manually correct the logic after testing with edge cases.

### 3. Type Safety Benefits

TypeScript strict mode combined with AI suggestions created a powerful workflow:

```typescript
// AI suggested the structure
interface ComplianceBalance {
  shipId: string;
  year: number;
  cbGco2eq: number;
  // ...
}

// But I had to add proper null handling
const cb = await repository.findByShipAndYear(shipId, year);
if (!cb) {
  throw new Error(`No CB found for ship ${shipId}`);
}
```

The combination of AI code generation and TypeScript's type checking caught many errors before runtime.

---

## Efficiency Gains vs Manual Coding

### Time Saved: ~70% on boilerplate

**Tasks Where AI Was Most Efficient:**

1. **Configuration Files** (95% faster)
   - package.json, tsconfig.json, eslint configs
   - Would have taken 30 minutes manually, AI did it in 3 minutes

2. **Repository Implementations** (80% faster)
   - CRUD operations follow predictable patterns
   - AI generated complete repositories with proper SQL queries
   - I only needed to verify table/column names

3. **React Components Structure** (70% faster)
   - AI created component scaffolding instantly
   - State management hooks were properly set up
   - I focused on styling and UX, not boilerplate

4. **Type Definitions** (75% faster)
   - AI inferred types from domain models
   - Generated API request/response types automatically
   - Reduced typing errors significantly

### Tasks Where Manual Coding Was Better:

1. **Complex Business Logic** (AI saved ~30% time)
   - Pool allocation algorithm required manual implementation
   - CB validation rules needed careful consideration
   - AI suggestions were starting points, not solutions

2. **Error Handling Strategy** (AI saved ~40% time)
   - AI generated try-catch blocks
   - But error messages and recovery strategies needed human thought
   - User experience considerations were manual

3. **API Design** (AI saved ~50% time)
   - AI suggested RESTful patterns
   - But endpoint design (what to expose, how to structure) was human-driven
   - Naming conventions required consistency checks

### Quantitative Comparison

| Task Category | Est. Manual Time | With AI | Time Saved | AI Contribution |
|---------------|------------------|---------|------------|-----------------|
| Project setup | 45 min | 10 min | 35 min | 80% |
| Domain layer | 90 min | 30 min | 60 min | 65% |
| Repositories | 120 min | 25 min | 95 min | 80% |
| Use cases | 80 min | 30 min | 50 min | 60% |
| API controllers | 60 min | 20 min | 40 min | 70% |
| Frontend setup | 40 min | 15 min | 25 min | 60% |
| UI components | 180 min | 60 min | 120 min | 65% |
| Testing | 90 min | 30 min | 60 min | 65% |
| **Total** | **~11 hours** | **~3.5 hours** | **~7.5 hours** | **~68%** |

---

## Improvements I'd Make Next Time

### 1. Better Prompt Engineering

**What I Did:**
```
"Create a route entity with GHG calculation"
```

**What I Should Do:**
```
"Create a Route entity class that:
1. Encapsulates route data (routeId, vesselType, fuelType, etc.)
2. Provides a calculateEnergyInScope() method: fuelConsumption × 41,000 MJ/t
3. Follows immutability patterns (return new instance for updates)
4. Has no dependencies on external frameworks
5. Includes TypeScript strict typing"
```

**Lesson:** More specific prompts = better first-attempt code.

### 2. Iterative Development with AI

**Current Approach:**
- Generate large code blocks
- Manually review and fix
- High cognitive load

**Better Approach:**
1. Generate interface definitions first
2. Get AI to implement one method at a time
3. Test each piece before moving forward
4. Build complexity incrementally

This would reduce the need for large-scale refactoring.

### 3. Test-Driven Development with AI

**What I Should Do:**
```typescript
// 1. Write test first (manually)
test('should calculate positive CB when actual < target', () => {
  const cb = ComplianceBalance.calculateCB(89.3368, 88.0, 196800000);
  expect(cb).toBeGreaterThan(0);
});

// 2. Ask AI: "Implement ComplianceBalance.calculateCB to pass this test"
// 3. AI generates implementation
// 4. Run test, iterate if needed
```

This would ensure AI-generated code meets specifications from the start.

### 4. Documentation as Part of Generation

**Current:** Code first, documentation later  
**Better:** Ask AI to generate code WITH documentation

```typescript
/**
 * Calculates the compliance balance according to FuelEU Maritime Regulation.
 * 
 * @param targetIntensity - Target GHG intensity in gCO₂e/MJ
 * @param actualIntensity - Actual GHG intensity in gCO₂e/MJ
 * @param energyInScope - Total energy consumed in MJ
 * @returns Compliance balance in gCO₂eq (positive = surplus, negative = deficit)
 * 
 * @example
 * const cb = ComplianceBalance.calculateCB(89.3368, 88.0, 196800000);
 * // Returns: 263,036,544 gCO₂eq (surplus)
 */
static calculateCB(targetIntensity, actualIntensity, energyInScope) {
  return (targetIntensity - actualIntensity) * energyInScope;
}
```

### 5. AI-Assisted Code Review

**What I'd Add:**
- Use AI to review my code for:
  - Security vulnerabilities
  - Performance issues
  - TypeScript best practices
  - Hexagonal architecture violations

Example: "Review this repository implementation. Does it violate hexagonal architecture principles?"

---

## Key Takeaways

### What Works Well

✅ **AI for Repetitive Patterns**
- CRUD operations, API endpoints, form handlers
- AI eliminates 80-90% of boilerplate

✅ **AI for Structure**
- Setting up project scaffolding
- Creating consistent file structures
- Generating type definitions

✅ **AI as a Pair Programmer**
- Suggests alternative approaches
- Catches syntax errors quickly
- Speeds up mundane tasks

### What Requires Human Oversight

⚠️ **Business Logic Correctness**
- Formulas must be manually verified
- Edge cases need human consideration
- Domain rules require business knowledge

⚠️ **Architecture Decisions**
- AI follows patterns but doesn't design systems
- Strategic decisions (what to build, how to structure) are human

⚠️ **User Experience**
- Error message quality
- UI/UX flow decisions
- Accessibility considerations

### The Optimal Workflow

```
1. Human: Define architecture and requirements
2. AI: Generate boilerplate and structure
3. Human: Implement complex business logic
4. AI: Suggest improvements and catch errors
5. Human: Review, test, and validate
6. AI: Generate documentation
7. Human: Final review and deployment
```

---

## Conclusion

Using AI agents for this project was transformative. The **70% time savings** allowed me to focus on architecture, business logic, and user experience rather than typing boilerplate code.

However, AI is a tool, not a replacement for engineering judgment. The best results came from:
- Clear communication (specific prompts)
- Human verification (especially for business logic)
- Iterative refinement (AI suggests, human reviews, repeat)

**Most Important Lesson:**  
AI accelerates implementation but cannot replace domain knowledge, architectural thinking, or critical evaluation. The future of software engineering is human creativity amplified by AI efficiency.

---

**Would I use AI agents again?** Absolutely. But with better prompt engineering and a more iterative approach.

**Final Thought:**  
AI tools like GitHub Copilot have moved from "nice to have" to "essential" in my development workflow - much like Stack Overflow did a decade ago. The key is learning to use them effectively while maintaining code quality and correctness.
