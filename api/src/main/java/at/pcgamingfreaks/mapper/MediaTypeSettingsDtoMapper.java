package at.pcgamingfreaks.mapper;

import at.pcgamingfreaks.model.db.MediaTypeSettings;
import at.pcgamingfreaks.model.dto.MediaTypeSettingsDTO;

public class MediaTypeSettingsDtoMapper {
	public static MediaTypeSettingsDTO map(MediaTypeSettings settings) {
		MediaTypeSettingsDTO dto = new MediaTypeSettingsDTO();
		dto.setLoginPull(settings.isLoginPull());
		dto.setAutoPush(settings.isAutoPush());
		dto.setShowPublic(settings.isShowPublic());
		dto.setHidden(settings.isHidden());
		return dto;
	}
}