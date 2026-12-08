package at.pcgamingfreaks.model.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MediaTypeSettingsDTO {
	private Boolean loginPull;
	private Boolean autoPush;
	private Boolean showPublic;
	private Boolean hidden;
}