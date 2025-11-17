# Change History Design

## Requirements
- Track the revision history of a Form Submission
- Record what fields changed and when they changed
- Consider future expansion to other entities

## Data Model Design

I propose a simple table to track form submission changes:

```python
class FormRevision(Base):
    __tablename__ = "form_revision"

    id = Column(String(length=32), primary_key=True, index=True, default=secrets.token_urlsafe)
    created_at = Column(DateTime, index=True)
    
    # Form submission reference
    form_id = Column(String(length=32), ForeignKey("form_submission.id"), index=True, nullable=False)
    form = relationship("FormSubmission", back_populates="revisions")
    
    # Snapshot of the form at this point in time
    name = Column(String)
    email = Column(String)
    phone_number = Column(String)
    status = Column(Integer)
    
    # Basic change tracking
    changed_fields = Column(String)  # Comma-separated list of fields that changed
    changed_by = Column(String, nullable=True)  # User who made the change
```

## How It Works

1. When a form submission is created, we create the initial revision.
2. When a form is updated, we:
   - Create a new revision with the current state
   - Record which fields changed in the `changed_fields` column

## Example Usage

```python
async def update_form_submission(db, form_id, update_data, user_id=None):
    # Get the current form
    form = await crud.form.get(db, id=form_id)
    
    # Track which fields are changing
    changed_fields = []
    for field, new_value in update_data.items():
        old_value = getattr(form, field, None)
        if old_value != new_value:
            changed_fields.append(field)
    
    # Update the form
    updated_form = await crud.form.update(db, db_obj=form, obj_in=update_data)
    
    # Create a revision if fields changed
    if changed_fields:
        revision = FormRevision(
            created_at=datetime.now(timezone.utc).replace(tzinfo=None),
            form_id=form_id,
            name=updated_form.name,
            email=updated_form.email,
            phone_number=updated_form.phone_number,
            status=updated_form.status,
            changed_fields=",".join(changed_fields),
            changed_by=user_id
        )
        db.add(revision)
        await db.commit()
    
    return updated_form
```

## Querying Revision History

```python
async def get_form_revision_history(db, form_id):
    statement = select(FormRevision).filter(
        FormRevision.form_id == form_id
    ).order_by(FormRevision.created_at.desc())
    
    result = await db.scalars(statement)
    return result.all()
```

## Limitations

This simple design has some limitations:

1. It's specific to form submissions and not easily extensible to other entities
2. It stores complete snapshots rather than just the changes
3. It doesn't provide detailed field-by-field comparison
4. The changed_fields column has limited queryability

## Future Improvements

If more robust change tracking is needed in the future, we could:

1. Create a generic change history table that works with any entity
2. Add more sophisticated diff tracking for field values
3. Implement a more queryable structure for changed fields