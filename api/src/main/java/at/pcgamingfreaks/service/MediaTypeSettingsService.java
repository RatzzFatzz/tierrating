package at.pcgamingfreaks.service;

import at.pcgamingfreaks.exceptions.MediaSourceUnconfiguredException;
import at.pcgamingfreaks.mapper.MediaTypeSettingsDtoMapper;
import at.pcgamingfreaks.model.db.MediaSourceConnection;
import at.pcgamingfreaks.model.db.MediaTypeSettings;
import at.pcgamingfreaks.model.db.User;
import at.pcgamingfreaks.model.dto.MediaTypeSettingsDTO;
import at.pcgamingfreaks.model.enums.MediaSource;
import at.pcgamingfreaks.model.enums.MediaType;
import at.pcgamingfreaks.model.repo.MediaSourceConnectionRepository;
import at.pcgamingfreaks.model.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MediaTypeSettingsService {
	private final UserRepository userRepository;
	private final MediaSourceConnectionRepository mediaSourceConnectionRepository;

	@Transactional(readOnly = true)
	public MediaTypeSettingsDTO get(String username, MediaSource source, MediaType type) {
		MediaSourceConnection connection = getConnection(username, source);
		MediaTypeSettings settings = connection.getMediaTypeSettings().get(type);
		if (settings == null) {
			settings = new MediaTypeSettings();
			settings.setType(type);
		}
		return MediaTypeSettingsDtoMapper.map(settings);
	}

	@Transactional
	public MediaTypeSettingsDTO update(String username, MediaSource source, MediaType type, MediaTypeSettingsDTO updates) {
		MediaSourceConnection connection = getConnection(username, source);
		MediaTypeSettings settings = connection.getMediaTypeSettings().get(type);
		if (settings == null) {
			settings = new MediaTypeSettings();
			settings.setType(type);
			connection.putMediaTypeSettings(settings);
		}

		if (updates.getLoginPull() != null) settings.setLoginPull(updates.getLoginPull());
		if (updates.getAutoPush() != null) settings.setAutoPush(updates.getAutoPush());
		if (updates.getShowPublic() != null) settings.setShowPublic(updates.getShowPublic());
		if (updates.getHidden() != null) settings.setHidden(updates.getHidden());

		mediaSourceConnectionRepository.save(connection);
		return MediaTypeSettingsDtoMapper.map(settings);
	}

	private MediaSourceConnection getConnection(String username, MediaSource source) {
		User user = userRepository.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException(username));
		if (!user.hasMediaSourceConnection(source)) throw new MediaSourceUnconfiguredException(source);
		return user.getConnections().get(source);
	}
}